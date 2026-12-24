"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  AtSign,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Smile,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import {
  canUserPostInGroup,
  getGroupById,
  getGroupMembers,
  getMyGroups,
} from "@/lib/groups-utils";
import { SupabaseStorage } from "@/lib/supabase-storage";
import { useToast } from "@/hooks/use-toast";
import type { Group, GroupMessage, UserProfile } from "@/types";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getInitials } from "@/components/content/post-item-utils";
import { SimpleRotatingSpinner } from "@/components/ui/loading-spinners";

const MAX_LENGTH = 2000;
const EMOJIS = ["👍", "🎉", "🙏", "🔥", "✨", "👀", "🚀", "💡"];
const REACTION_EMOJIS = ["👍", "❤️", "😂", "🔥", "🎉", "👀"];

const formatSize = (b?: number) => {
  if (!b || b <= 0) return "";
  return b < 1024 * 1024
    ? `${Math.max(1, Math.round(b / 1024))} KB`
    : `${(b / (1024 * 1024)).toFixed(1)} MB`;
};

const isImageName = (n?: string) =>
  Boolean(n && /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(n));

const makeHandle = (member: UserProfile) => {
  const base = (member.full_name || member.email?.split("@")[0] || "member")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return base || "member";
};

function formatMessageTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDayLabel(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return { open, setOpen, ref };
}

const popoverMotion = {
  initial: { opacity: 0, y: 6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, scale: 0.97 },
  transition: { duration: 0.15 },
};

const POPOVER =
  "absolute bottom-full z-30 mb-2 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40";

const TOOL_BTN =
  "grid h-8 w-8 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200";

interface ClubChatWorkspaceProps {
  /** Selected group ID (from /clubs/[groupId]). When omitted on desktop, user picks or first group loads. */
  initialGroupId?: string;
}

export function ClubChatWorkspace({ initialGroupId }: ClubChatWorkspaceProps) {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const uid = useId();

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [groupSearch, setGroupSearch] = useState("");
  const [activeGroupId, setActiveGroupId] = useState<string | null>(
    initialGroupId ?? null
  );

  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [canPost, setCanPost] = useState(false);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Composer state
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [pendingFiles, setPendingFiles] = useState<
    { id: string; file: File }[]
  >([]);
  const [isSending, setIsSending] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionDismissed, setMentionDismissed] = useState(false);
  const [reactPickerFor, setReactPickerFor] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const emojiPop = usePopover();

  const allowedRoles = ["admin", "faculty", "student"];
  const hasAccess = Boolean(user && allowedRoles.includes(user.role));

  // Keep activeGroupId synced with route param changes
  useEffect(() => {
    if (initialGroupId) {
      setActiveGroupId(initialGroupId);
    }
  }, [initialGroupId]);

  // Redirect unauthorized / logged-out users
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
    } else if (!hasAccess) {
      router.replace(user.role === "alumni" ? "/alumni" : "/dashboard");
    }
  }, [authLoading, user, hasAccess, router]);

  // Load user's groups for the left sidebar
  useEffect(() => {
    if (authLoading || !user || !hasAccess) return;
    let cancelled = false;

    const loadGroups = async () => {
      setGroupsLoading(true);
      try {
        let list = user.groups && user.groups.length > 0 ? user.groups : [];
        if (list.length === 0) {
          list = await getMyGroups(user);
        }
        // If user is admin visiting a group not in list, still allow it
        if (!cancelled) {
          setGroups(list);
          // On desktop /clubs (no initialGroupId), auto-select first group
          if (
            !initialGroupId &&
            !activeGroupId &&
            list.length > 0 &&
            typeof window !== "undefined" &&
            window.innerWidth >= 1024
          ) {
            setActiveGroupId(list[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load groups:", err);
      } finally {
        if (!cancelled) setGroupsLoading(false);
      }
    };

    void loadGroups();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, hasAccess, initialGroupId, activeGroupId]);

  // Load active group metadata, members, permissions, messages, and realtime channel
  const fetchMessages = useCallback(async (gid: string) => {
    const { data, error } = await supabase
      .from("group_messages")
      .select("*")
      .eq("group_id", gid)
      .order("timestamp", { ascending: true });

    if (error) {
      console.error("Error loading messages:", error);
      return;
    }
    setMessages((data || []) as GroupMessage[]);
  }, []);

  useEffect(() => {
    if (authLoading || !user || !hasAccess || !activeGroupId) return;
    let cancelled = false;

    const loadChat = async () => {
      setChatLoading(true);
      try {
        const found = await getGroupById(activeGroupId);
        if (cancelled) return;

        if (!found) {
          toast({ title: "Group Not Found", variant: "destructive" });
          setActiveGroup(null);
          setActiveGroupId(null);
          if (initialGroupId) router.replace("/clubs");
          return;
        }

        const [groupMembers, postAllowed] = await Promise.all([
          getGroupMembers(activeGroupId),
          canUserPostInGroup(user.uid, activeGroupId),
        ]);
        if (cancelled) return;

        const isAdmin = user.role === "admin";
        const isMember = groupMembers.some((m) => m.id === user.uid);
        if (!isMember && !isAdmin) {
          toast({
            title: "Access Denied",
            description: "You are not a member of this group.",
            variant: "destructive",
          });
          setActiveGroup(null);
          setActiveGroupId(null);
          if (initialGroupId) router.replace("/clubs");
          return;
        }

        setActiveGroup(found);
        setMembers(groupMembers);
        setCanPost(isAdmin || postAllowed);

        await fetchMessages(activeGroupId);
        SupabaseStorage.initializeBucket().catch(() => {});
      } catch (err) {
        console.error("Error loading group chat:", err);
      } finally {
        if (!cancelled) setChatLoading(false);
      }
    };

    void loadChat();

    const channel = supabase
      .channel(`group_messages_${activeGroupId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "group_messages",
          filter: `group_id=eq.${activeGroupId}`,
        },
        (payload) => {
          const incoming = payload.new as GroupMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "group_messages",
          filter: `group_id=eq.${activeGroupId}`,
        },
        (payload) => {
          const updated = payload.new as GroupMessage;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "group_messages",
          filter: `group_id=eq.${activeGroupId}`,
        },
        (payload) => {
          const removedId = (payload.old as { id: string }).id;
          setMessages((prev) => prev.filter((m) => m.id !== removedId));
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [authLoading, user, hasAccess, activeGroupId, initialGroupId, router, toast, fetchMessages]);

  // Auto-resize textarea
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const el = threadRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages.length, activeGroupId, isSending]);

  // Close reaction picker on outside click
  useEffect(() => {
    if (!reactPickerFor) return;
    const close = () => setReactPickerFor(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [reactPickerFor]);

  // Filtered groups for sidebar
  const filteredGroups = useMemo(() => {
    const q = groupSearch.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.description || "").toLowerCase().includes(q) ||
        (g.branch || "").toLowerCase().includes(q)
    );
  }, [groups, groupSearch]);

  const officialList = filteredGroups.filter((g) => g.type === "official");
  const studentList = filteredGroups.filter((g) => g.type === "student");

  // Mentions built from real group members
  const mentionMembers = useMemo(
    () =>
      members.map((m) => ({
        id: m.id,
        name: m.full_name || m.email,
        handle: makeHandle(m),
        avatar: m.avatar_url || "",
        role: m.role,
      })),
    [members]
  );

  const beforeCaret = text.slice(0, caret);
  const mentionMatch = /(^|\s)@(\w*)$/.exec(beforeCaret);
  const mentionQuery = mentionMatch ? mentionMatch[2].toLowerCase() : null;
  const mentionOptions = useMemo(() => {
    if (mentionQuery === null) return [];
    return mentionMembers
      .filter(
        (m) =>
          m.handle.startsWith(mentionQuery) ||
          m.name.toLowerCase().includes(mentionQuery)
      )
      .slice(0, 6);
  }, [mentionMembers, mentionQuery]);

  const mentionOpen =
    mentionQuery !== null && !mentionDismissed && mentionOptions.length > 0;
  const activeMention = Math.min(
    mentionIndex,
    Math.max(0, mentionOptions.length - 1)
  );

  const insertAt = (insert: string, replaceFrom = caret) => {
    const next = (text.slice(0, replaceFrom) + insert + text.slice(caret)).slice(
      0,
      MAX_LENGTH
    );
    const pos = Math.min(replaceFrom + insert.length, next.length);
    setText(next);
    setCaret(pos);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const pickMention = (handle: string) => {
    const start = caret - (mentionQuery?.length ?? 0) - 1;
    insertAt(`@${handle} `, start);
    setMentionIndex(0);
  };

  const handleSelectGroup = (g: Group) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      router.push(`/clubs/${g.id}`);
    } else {
      setActiveGroupId(g.id);
      if (initialGroupId && initialGroupId !== g.id) {
        router.replace(`/clubs/${g.id}`, { scroll: false });
      }
    }
  };

  const handleCopyMessage = async (msg: GroupMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content || "");
      toast({ title: "Copied", description: "Message copied to clipboard." });
    } catch {
      toast({
        title: "Copy failed",
        description: "Clipboard permission denied.",
        variant: "destructive",
      });
    }
  };

  const handleShareMessage = async (msg: GroupMessage) => {
    const shareText = `${msg.author_name}: ${msg.content}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: activeGroup?.name || "APS Connect Club Message",
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or share failed — fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      toast({ title: "Shared", description: "Message copied for sharing." });
    } catch {
      toast({
        title: "Share failed",
        description: "Could not share this message.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMessage = async (msg: GroupMessage) => {
    if (!user) return;
    if (msg.author_uid !== user.uid && user.role !== "admin") {
      toast({
        title: "Permission Denied",
        description: "You can only delete your own messages.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from("group_messages")
        .delete()
        .eq("id", msg.id);

      if (error) {
        toast({
          title: "Delete Failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      toast({ title: "Deleted", description: "Message deleted." });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete message.",
        variant: "destructive",
      });
    }
  };

  const handleToggleReaction = async (msg: GroupMessage, emoji: string) => {
    if (!user) return;
    setReactPickerFor(null);
    const existing = msg.reactions || [];
    const found = existing.find((r) => r.emoji === emoji);

    let updated;
    if (found) {
      const hasReacted = found.users.includes(user.uid);
      const users = hasReacted
        ? found.users.filter((id) => id !== user.uid)
        : [...found.users, user.uid];
      updated =
        users.length > 0
          ? existing.map((r) =>
              r.emoji === emoji ? { ...r, count: users.length, users } : r
            )
          : existing.filter((r) => r.emoji !== emoji);
    } else {
      updated = [...existing, { emoji, count: 1, users: [user.uid] }];
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, reactions: updated } : m))
    );

    const { error } = await supabase
      .from("group_messages")
      .update({ reactions: updated })
      .eq("id", msg.id);

    if (error) {
      console.error("Failed to save reaction:", error);
      // Roll back
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, reactions: existing } : m))
      );
    }
  };

  const sendMessage = async () => {
    const body = text.trim();
    if ((!body && pendingFiles.length === 0) || !user || !activeGroup || isSending || !canPost) {
      return;
    }

    setIsSending(true);
    try {
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("avatar_url")
        .eq("id", user.uid)
        .maybeSingle();

      const avatarUrl = userProfile?.avatar_url || user.avatarDataUrl || null;
      let messageData: Omit<GroupMessage, "id">;

      if (pendingFiles.length > 0) {
        const rawFiles = pendingFiles.map((p) => p.file);
        const uploadedFiles = await SupabaseStorage.uploadFiles(rawFiles, user.uid);
        const first = rawFiles[0];
        let messageType: "text" | "image" | "video" | "audio" | "document" | "file" =
          "file";
        if (first.type.startsWith("image/")) messageType = "image";
        else if (first.type.startsWith("video/")) messageType = "video";
        else if (first.type.startsWith("audio/")) messageType = "audio";
        else if (
          first.type.includes("pdf") ||
          first.type.includes("document") ||
          first.type.includes("text")
        ) {
          messageType = "document";
        }

        messageData = {
          group_id: activeGroup.id,
          author_uid: user.uid,
          author_name: user.displayName || "Unknown User",
          author_avatar_url: avatarUrl,
          content:
            body ||
            (rawFiles.length === 1
              ? first.name
              : `Sent ${rawFiles.length} files`),
          timestamp: new Date().toISOString(),
          message_type: messageType,
          file_name: rawFiles.length === 1 ? first.name : undefined,
          file_size: rawFiles.length === 1 ? first.size : undefined,
          file_type: rawFiles.length === 1 ? first.type : undefined,
          file_url: rawFiles.length === 1 ? uploadedFiles[0]?.url : undefined,
          attachments: uploadedFiles.map((f) => ({
            name: f.name,
            size: f.size,
            type: f.type,
            url: f.url,
            uploaded: f.uploaded,
          })),
        };
      } else {
        messageData = {
          group_id: activeGroup.id,
          author_uid: user.uid,
          author_name: user.displayName || "Unknown User",
          author_avatar_url: avatarUrl,
          content: body,
          timestamp: new Date().toISOString(),
          message_type: "text",
        };
      }

      const { data: savedMessage, error } = await supabase
        .from("group_messages")
        .insert(messageData)
        .select()
        .single();

      if (error) throw error;

      setMessages((prev) =>
        prev.some((m) => m.id === savedMessage.id)
          ? prev
          : [...prev, { ...(savedMessage as GroupMessage), reactions: [] }]
      );

      // Notify members on official channels (best-effort)
      if (activeGroup.type === "official") {
        const otherMembers = members.filter((m) => m.id !== user.uid);
        if (otherMembers.length > 0) {
          const notifications = otherMembers.map((member) => ({
            id: `group-${activeGroup.id}-${savedMessage.id}-${member.id}-${Date.now()}`,
            user_id: member.id,
            type: "group_message",
            title: `New message in ${activeGroup.name}`,
            message: `${user.displayName || "Someone"} posted in ${activeGroup.name}`,
            href: `/clubs/${activeGroup.id}`,
            read: false,
          }));
          void supabase.from("notifications").insert(notifications);
        }
      }

      setText("");
      setCaret(0);
      setPendingFiles([]);
      setMentionDismissed(false);
    } catch (err: any) {
      console.error("Error sending message:", err);
      toast({
        title: "Send failed",
        description: err?.message || "Could not send your message.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const delta = e.key === "ArrowDown" ? 1 : -1;
        setMentionIndex(
          (activeMention + delta + mentionOptions.length) %
            mentionOptions.length
        );
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pickMention(mentionOptions[activeMention].handle);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMentionDismissed(true);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const dashboardHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "faculty"
        ? "/faculty"
        : "/student";

  const canSend =
    (text.trim().length > 0 || pendingFiles.length > 0) && !isSending && canPost;
  const nearLimit = text.length > MAX_LENGTH * 0.9;

  if (authLoading || !user || !hasAccess) {
    return (
      <div className="container mx-auto flex min-h-[calc(100vh-10rem)] items-center justify-center p-4">
        <SimpleRotatingSpinner className="h-10 w-10 text-primary" />
      </div>
    );
  }

  // On mobile/tablet (<lg): show only sidebar on /clubs, only chat on /clubs/[groupId]
  const showSidebarOnMobile = !initialGroupId;
  const showChatOnMobile = Boolean(initialGroupId);

  const renderGroupRow = (g: Group) => {
    const isActive = g.id === activeGroupId;
    const isOfficial = g.type === "official";
    return (
      <button
        key={g.id}
        type="button"
        onClick={() => handleSelectGroup(g)}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
          isActive
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "text-zinc-800 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800/70"
        )}
      >
        <span
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-semibold",
            isActive
              ? "bg-white/15 text-white dark:bg-zinc-900/15 dark:text-zinc-900"
              : isOfficial
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
                : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"
          )}
        >
          {isOfficial ? (
            <Shield className="h-4 w-4" />
          ) : (
            <MessageSquare className="h-4 w-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{g.name}</p>
          <p
            className={cn(
              "truncate text-xs",
              isActive
                ? "text-zinc-300 dark:text-zinc-600"
                : "text-zinc-500 dark:text-zinc-400"
            )}
          >
            {g.description || `${g.branch || "Campus"} • ${g.semester || "All"}`}
          </p>
        </div>
      </button>
    );
  };

  // Group messages by day for subtle WhatsApp-style date dividers
  const renderMessages = () => {
    let lastDay = "";
    return messages.map((m) => {
      const isMe = m.author_uid === user.uid;
      const canDelete = isMe || user.role === "admin";
      const dayLabel = formatDayLabel(m.timestamp);
      const showDay = dayLabel && dayLabel !== lastDay;
      lastDay = dayLabel;

      let parsedAttachments = m.attachments;
      if (typeof parsedAttachments === "string") {
        try {
          parsedAttachments = JSON.parse(parsedAttachments);
        } catch {
          parsedAttachments = [];
        }
      }
      const attachmentList = Array.isArray(parsedAttachments)
        ? parsedAttachments
        : [];
      if (attachmentList.length === 0 && m.file_url) {
        attachmentList.push({
          name: m.file_name || "Attachment",
          size: m.file_size || 0,
          type: m.file_type || "",
          url: m.file_url,
          uploaded: true,
        });
      }

      return (
        <React.Fragment key={m.id}>
          {showDay && (
            <div className="my-3 flex justify-center">
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                {dayLabel}
              </span>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className={cn(
              "group flex flex-col",
              isMe ? "items-end" : "items-start"
            )}
          >
            {/* Author header for others */}
            {!isMe && (
              <div className="mb-1 flex items-center gap-1.5 pl-1">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={m.author_avatar_url || undefined} />
                  <AvatarFallback className="bg-zinc-200 text-[9px] text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                    {getInitials(m.author_name || "U")}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {m.author_name}
                </span>
              </div>
            )}

            <div
              className={cn(
                "flex max-w-[90%] flex-col gap-1 sm:max-w-[78%] lg:max-w-[72%]",
                isMe ? "items-end" : "items-start"
              )}
            >
              {/* Attachments */}
              {attachmentList.length > 0 && (
                <div
                  className={cn(
                    "flex flex-wrap gap-1.5",
                    isMe ? "justify-end" : "justify-start"
                  )}
                >
                  {attachmentList.map((att, idx) => {
                    let safeAttUrl: string | null = null;
                    try {
                      const p = new URL(att.url || "", window.location.origin);
                      if (p.protocol === "https:" || p.protocol === "http:") {
                        safeAttUrl = p.toString();
                      }
                    } catch {
                      safeAttUrl = null;
                    }
                    if (!safeAttUrl) return null;

                    const isSvg =
                      (att.name || "").toLowerCase().endsWith(".svg") ||
                      att.type === "image/svg+xml";
                    const img =
                      !isSvg &&
                      (isImageName(att.name) ||
                        (att.type && att.type.startsWith("image/")));
                    if (img) {
                      return (
                        <a
                          key={`${m.id}-att-${idx}`}
                          href={safeAttUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          <img
                            src={safeAttUrl}
                            alt={att.name}
                            className="max-h-56 max-w-[260px] object-cover"
                          />
                        </a>
                      );
                    }
                    return (
                      <a
                        key={`${m.id}-att-${idx}`}
                        href={safeAttUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                        <span className="max-w-[160px] truncate font-medium">
                          {att.name}
                        </span>
                        {att.size ? (
                          <span className="text-[10px] text-zinc-400">
                            {formatSize(att.size)}
                          </span>
                        ) : null}
                        <Download className="h-3 w-3 text-zinc-400" />
                      </a>
                    );
                  })}
                </div>
              )}

              {/* Message bubble + hover action bar */}
              <div
                className={cn(
                  "flex items-end gap-1.5",
                  isMe ? "flex-row-reverse" : "flex-row"
                )}
              >
                {m.content && (
                  <div
                    className={cn(
                      "whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm",
                      isMe
                        ? "rounded-br-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                        : "rounded-bl-md bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
                    )}
                  >
                    {m.content.split(/(@\w+)/g).map((part, i) =>
                      /^@\w+$/.test(part) ? (
                        <span
                          key={i}
                          className={cn(
                            "font-medium",
                            isMe
                              ? "text-sky-300 dark:text-sky-600"
                              : "text-sky-600 dark:text-sky-400"
                          )}
                        >
                          {part}
                        </span>
                      ) : (
                        part
                      )
                    )}
                    <span
                      className={cn(
                        "ml-2 inline-block align-bottom text-[10px]",
                        isMe
                          ? "text-zinc-400 dark:text-zinc-500"
                          : "text-zinc-400 dark:text-zinc-500"
                      )}
                    >
                      {formatMessageTime(m.timestamp)}
                    </span>
                  </div>
                )}

                {/* Copy / Share / React / Delete toolbar */}
                <div className="relative flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <button
                    type="button"
                    title="React"
                    aria-label="React to message"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReactPickerFor(reactPickerFor === m.id ? null : m.id);
                    }}
                    className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  >
                    <Smile className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Copy"
                    aria-label="Copy message"
                    onClick={() => void handleCopyMessage(m)}
                    className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Share"
                    aria-label="Share message"
                    onClick={() => void handleShareMessage(m)}
                    className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      title="Delete"
                      aria-label="Delete message"
                      onClick={() => void handleDeleteMessage(m)}
                      className="grid h-7 w-7 place-items-center rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {reactPickerFor === m.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={cn(
                        "absolute bottom-full z-40 mb-1 flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white px-1.5 py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900",
                        isMe ? "right-0" : "left-0"
                      )}
                    >
                      {REACTION_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => void handleToggleReaction(m, em)}
                          className="grid h-7 w-7 place-items-center rounded-full text-sm transition-transform hover:scale-125 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reactions pills */}
              {m.reactions && m.reactions.length > 0 && (
                <div className="flex flex-wrap gap-1 px-1">
                  {m.reactions.map((r) => {
                    const reacted = r.users.includes(user.uid);
                    return (
                      <button
                        key={r.emoji}
                        type="button"
                        onClick={() => void handleToggleReaction(m, r.emoji)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition",
                          reacted
                            ? "border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-300"
                            : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                        )}
                      >
                        <span>{r.emoji}</span>
                        <span className="tabular-nums font-medium">{r.count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </React.Fragment>
      );
    });
  };

  return (
    <div className="container mx-auto max-w-7xl px-2 py-3 sm:px-4 sm:py-4">
      <div className="flex h-[calc(100dvh-6.25rem)] w-full overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
        {/* LEFT SIDEBAR: Group list (full width on mobile /clubs, split 340px on laptop) */}
        <aside
          className={cn(
            "flex-col border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:flex lg:w-[340px] lg:shrink-0 lg:border-r",
            showSidebarOnMobile ? "flex w-full" : "hidden"
          )}
        >
          <div className="flex items-center justify-between border-b border-zinc-200/70 px-4 py-3.5 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-xl"
                onClick={() => router.push(dashboardHref as any)}
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Clubs &amp; Groups
                </h1>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {groups.length} {groups.length === 1 ? "group" : "groups"}
                </p>
              </div>
            </div>
          </div>

          {/* Search groups */}
          <div className="p-3 pb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder="Search groups…"
                className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-9 pr-3 text-xs text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-300 focus:bg-white dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-100 dark:focus:border-zinc-600 dark:focus:bg-zinc-900"
              />
            </div>
          </div>

          {/* Scrollable group list */}
          <div className="flex-1 space-y-4 overflow-y-auto px-2.5 pb-4 [scrollbar-width:thin]">
            {groupsLoading ? (
              <div className="flex items-center justify-center py-12">
                <SimpleRotatingSpinner className="h-6 w-6 text-zinc-400" />
              </div>
            ) : filteredGroups.length === 0 ? (
              <div className="px-3 py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
                No groups found.
              </div>
            ) : (
              <>
                {officialList.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-3 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Official Channels
                    </p>
                    {officialList.map(renderGroupRow)}
                  </div>
                )}
                {studentList.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-3 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Student Groups
                    </p>
                    {studentList.map(renderGroupRow)}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Chat Thread + Modern ChatComposer */}
        <section
          className={cn(
            "min-w-0 flex-1 flex-col bg-zinc-50/40 dark:bg-zinc-950/30 lg:flex",
            showChatOnMobile ? "flex w-full" : "hidden"
          )}
        >
          {!activeGroupId ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                <MessageSquare className="h-7 w-7" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Select a club or group
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Choose a channel from the left to view messages, react, share, and collaborate.
                </p>
              </div>
            </div>
          ) : chatLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <SimpleRotatingSpinner className="h-8 w-8 text-primary" />
            </div>
          ) : !activeGroup ? (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-zinc-500">
              Group not available.
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200/70 bg-white px-3 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 rounded-xl lg:hidden"
                    onClick={() => router.push("/clubs")}
                    aria-label="Back to groups"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                    {activeGroup.type === "official" ? (
                      <Shield className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                      {activeGroup.name}
                    </h2>
                    <p className="flex items-center gap-1.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isSending
                            ? "animate-pulse bg-amber-400"
                            : "bg-emerald-400"
                        )}
                      />
                      {isSending ? "Sending…" : "Live"} · {members.length}{" "}
                      {members.length === 1 ? "member" : "members"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-xl"
                    title="Refresh messages"
                    onClick={async () => {
                      if (!activeGroupId) return;
                      setIsRefreshing(true);
                      await fetchMessages(activeGroupId);
                      setIsRefreshing(false);
                    }}
                  >
                    <RefreshCw
                      className={cn("h-4 w-4", isRefreshing && "animate-spin")}
                    />
                  </Button>

                  <Sheet>
                    <SheetTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 rounded-xl px-2.5 text-xs"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Members</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                      <SheetHeader>
                        <SheetTitle>{activeGroup.name}</SheetTitle>
                        <SheetDescription>
                          {members.length} group{" "}
                          {members.length === 1 ? "member" : "members"}
                        </SheetDescription>
                      </SheetHeader>
                      <div className="mt-4 max-h-[80vh] space-y-4 overflow-y-auto pr-1 [scrollbar-width:thin]">
                        {(["admin", "faculty", "student"] as const).map(
                          (role) => {
                            const roleMembers = members.filter(
                              (m) => m.role === role
                            );
                            if (roleMembers.length === 0) return null;
                            return (
                              <div key={role} className="space-y-1.5">
                                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                                  {role === "admin" && (
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                  )}
                                  {role === "faculty" && (
                                    <Shield className="h-3.5 w-3.5" />
                                  )}
                                  {role === "student" && (
                                    <Users className="h-3.5 w-3.5" />
                                  )}
                                  {role === "admin"
                                    ? "Admins"
                                    : role === "faculty"
                                      ? "Faculty"
                                      : "Students"}{" "}
                                  ({roleMembers.length})
                                </h4>
                                <div className="space-y-1">
                                  {roleMembers
                                    .sort((a, b) =>
                                      (a.full_name || a.email).localeCompare(
                                        b.full_name || b.email
                                      )
                                    )
                                    .map((member) => {
                                      const baseName =
                                        member.full_name || member.email;
                                      const subtitle =
                                        member.role === "student"
                                          ? member.student_id || member.usn || ""
                                          : member.faculty_title || "";
                                      return (
                                        <Link
                                          key={member.id}
                                          href={`/profile/${member.id}`}
                                          className="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                        >
                                          <Avatar className="h-8 w-8">
                                            <AvatarImage
                                              src={member.avatar_url || undefined}
                                            />
                                            <AvatarFallback className="text-xs">
                                              {getInitials(baseName)}
                                            </AvatarFallback>
                                          </Avatar>
                                          <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                              {baseName}
                                            </p>
                                            {subtitle && (
                                              <p className="truncate text-[11px] text-zinc-500">
                                                {subtitle}
                                              </p>
                                            )}
                                          </div>
                                        </Link>
                                      );
                                    })}
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              {/* Conversation Thread */}
              <div
                ref={threadRef}
                role="log"
                aria-live="polite"
                aria-label="Conversation"
                className="flex-1 space-y-2.5 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-5"
              >
                {messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-zinc-400 dark:text-zinc-500">
                    <MessageSquare className="mb-2 h-8 w-8 opacity-40" />
                    <p className="text-sm font-medium">No messages yet</p>
                    <p className="text-xs">
                      {canPost
                        ? "Start the conversation below."
                        : "Announcements will appear here."}
                    </p>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {renderMessages()}
                  </AnimatePresence>
                )}
              </div>

              {/* Composer Area */}
              <div className="border-t border-zinc-200/70 bg-white px-3 pb-3 pt-2.5 dark:border-zinc-800 dark:bg-zinc-900 sm:px-4">
                {!canPost ? (
                  <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400">
                    <Lock className="h-3.5 w-3.5" />
                    Only faculty and admins can post in this official channel.
                  </div>
                ) : (
                  <>
                    <div
                      className={cn(
                        "relative rounded-2xl border bg-zinc-50/70 transition-colors",
                        "border-zinc-200 focus-within:border-zinc-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-zinc-900/[0.04]",
                        "dark:border-zinc-700 dark:bg-zinc-800/40 dark:focus-within:border-zinc-600 dark:focus-within:bg-zinc-900 dark:focus-within:ring-white/[0.04]"
                      )}
                    >
                      {/* @Mention Popover */}
                      <AnimatePresence>
                        {mentionOpen && (
                          <motion.ul
                            {...popoverMotion}
                            id={`${uid}-mentions`}
                            role="listbox"
                            aria-label="Mention a member"
                            className={cn(POPOVER, "left-2 w-64")}
                          >
                            {mentionOptions.map((m, i) => (
                              <li
                                key={m.id}
                                role="option"
                                aria-selected={i === activeMention}
                              >
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onMouseEnter={() => setMentionIndex(i)}
                                  onClick={() => pickMention(m.handle)}
                                  className={cn(
                                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors",
                                    i === activeMention
                                      ? "bg-zinc-100 dark:bg-zinc-800"
                                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                                  )}
                                >
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={m.avatar || undefined} />
                                    <AvatarFallback className="text-[10px]">
                                      {getInitials(m.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-800 dark:text-zinc-100">
                                    {m.name}
                                  </span>
                                  <span className="shrink-0 text-[11px] text-zinc-400">
                                    @{m.handle}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>

                      {/* Attachment Chips */}
                      <AnimatePresence initial={false}>
                        {pendingFiles.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
                              {pendingFiles.map((item) => {
                                const isImg = isImageName(item.file.name);
                                const Icon = isImg ? ImageIcon : FileText;
                                return (
                                  <motion.span
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.85 }}
                                    className="flex h-8 items-center gap-2 rounded-xl border border-zinc-200 bg-white pl-1 pr-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                                  >
                                    <span
                                      className={cn(
                                        "grid h-6 w-6 place-items-center rounded-lg",
                                        isImg
                                          ? "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
                                          : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
                                      )}
                                    >
                                      <Icon className="h-3.5 w-3.5" />
                                    </span>
                                    <span className="max-w-[140px] truncate font-medium text-zinc-700 dark:text-zinc-200">
                                      {item.file.name}
                                    </span>
                                    <span className="text-[11px] text-zinc-400">
                                      {formatSize(item.file.size)}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Remove ${item.file.name}`}
                                      onClick={() =>
                                        setPendingFiles((prev) =>
                                          prev.filter((x) => x.id !== item.id)
                                        )
                                      }
                                      className="grid h-5 w-5 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </motion.span>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Auto-resizing Textarea */}
                      <label htmlFor={`${uid}-input`} className="sr-only">
                        Message
                      </label>
                      <textarea
                        ref={textareaRef}
                        id={`${uid}-input`}
                        rows={1}
                        value={text}
                        maxLength={MAX_LENGTH}
                        placeholder={`Message ${activeGroup.name}, @mention a member…`}
                        aria-autocomplete="list"
                        aria-controls={mentionOpen ? `${uid}-mentions` : undefined}
                        onChange={(e) => {
                          setText(e.target.value);
                          setCaret(e.target.selectionStart);
                          setMentionDismissed(false);
                        }}
                        onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
                        onKeyDown={onKeyDown}
                        className="block max-h-[120px] min-h-[44px] w-full resize-none bg-transparent px-3.5 pb-1 pt-3 text-sm leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
                      />

                      {/* Toolbar */}
                      <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
                        <button
                          type="button"
                          aria-label="Attach files"
                          onClick={() => fileRef.current?.click()}
                          className={TOOL_BTN}
                        >
                          <Paperclip className="h-4 w-4" />
                        </button>
                        <input
                          ref={fileRef}
                          type="file"
                          multiple
                          className="sr-only"
                          tabIndex={-1}
                          aria-hidden
                          onChange={(e) => {
                            const files = Array.from(e.target.files ?? []);
                            if (files.length) {
                              setPendingFiles((prev) => [
                                ...prev,
                                ...files.map((file, i) => ({
                                  id: `${Date.now()}-${i}-${file.name}`,
                                  file,
                                })),
                              ]);
                            }
                            e.target.value = "";
                            textareaRef.current?.focus();
                          }}
                        />

                        <div ref={emojiPop.ref} className="relative">
                          <button
                            type="button"
                            aria-label="Insert emoji"
                            aria-expanded={emojiPop.open}
                            onClick={() => emojiPop.setOpen((o) => !o)}
                            className={cn(
                              TOOL_BTN,
                              emojiPop.open &&
                                "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                            )}
                          >
                            <Smile className="h-4 w-4" />
                          </button>
                          <AnimatePresence>
                            {emojiPop.open && (
                              <motion.div
                                {...popoverMotion}
                                className={cn(
                                  POPOVER,
                                  "left-0 grid w-[168px] grid-cols-4 gap-0.5"
                                )}
                              >
                                {EMOJIS.map((em) => (
                                  <button
                                    key={em}
                                    type="button"
                                    aria-label={`Insert ${em}`}
                                    onClick={() => {
                                      insertAt(em);
                                      emojiPop.setOpen(false);
                                    }}
                                    className="grid h-9 w-9 place-items-center rounded-lg text-lg transition-transform hover:scale-110 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                  >
                                    {em}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <button
                          type="button"
                          aria-label="Mention someone"
                          onClick={() => {
                            const needsSpace =
                              caret > 0 && !/\s/.test(text[caret - 1] ?? "");
                            insertAt(needsSpace ? " @" : "@");
                            setMentionDismissed(false);
                          }}
                          className={TOOL_BTN}
                        >
                          <AtSign className="h-4 w-4" />
                        </button>

                        <span
                          className={cn(
                            "ml-auto mr-1.5 text-[11px] tabular-nums",
                            nearLimit
                              ? "text-amber-500 dark:text-amber-400"
                              : "text-zinc-400 dark:text-zinc-500"
                          )}
                        >
                          {text.length}/{MAX_LENGTH}
                        </span>

                        <motion.button
                          type="button"
                          onClick={() => void sendMessage()}
                          disabled={!canSend}
                          aria-label="Send message"
                          whileTap={{ scale: 0.92 }}
                          className={cn(
                            "grid h-8 w-8 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
                            canSend
                              ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                              : "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                          )}
                        >
                          {isSending ? (
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-400 border-t-white" />
                          ) : (
                            <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                          )}
                        </motion.button>
                      </div>
                    </div>
                    <p className="mt-1.5 hidden text-center text-[11px] text-zinc-400 dark:text-zinc-500 sm:block">
                      <kbd className="font-sans font-medium text-zinc-500 dark:text-zinc-400">
                        Enter
                      </kbd>{" "}
                      to send ·{" "}
                      <kbd className="font-sans font-medium text-zinc-500 dark:text-zinc-400">
                        Shift + Enter
                      </kbd>{" "}
                      for a new line
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
