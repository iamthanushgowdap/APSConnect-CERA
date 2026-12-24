"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Volume2, VolumeX, FileText } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AquariumPrompt } from "@/components/cera/aquarium-prompt";
import { sanitizeHtml } from "@/lib/sanitize-html";

interface ChatMessage {
  id: string;
  sender: "user" | "cera";
  text: string;
  type: "text" | "profile_card";
  timestamp: Date;
}

const QUICK_PROMPTS = [
  { label: "Timetable", query: "today's timetable" },
  { label: "Assignments", query: "assignments" },
  { label: "Attendance", query: "my attendance" },
  { label: "Fees", query: "fee balance" },
  { label: "Subjects", query: "my subjects" },
  { label: "Faculty", query: "faculty contacts" },
  { label: "Events", query: "upcoming events" },
  { label: "Profile", query: "about me" },
];

const escapePlainText = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatPlainText = (text: string) =>
  escapePlainText(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, '<code class="rounded bg-[#0b4757]/10 px-1.5 py-0.5 font-mono text-xs">$1</code>')
    .replace(/\n/g, "<br>");

const isHtmlResponse = (text: string) =>
  /<(?:style|div|table|section|article|ul|ol)\b/i.test(text);

const formatSemester = (sem?: string | null) => {
  if (!sem) return null;
  const trimmed = String(sem).trim();
  if (!trimmed) return null;
  return /^\d+$/.test(trimmed) ? `Sem ${trimmed}` : trimmed;
};

/**
 * Scoped stylesheet that harmonizes all CERA backend HTML cards
 * (assignments, fees, timetable, attendance, subjects, faculty, events)
 * into a single frosted-glass aqua card matching the aquarium UI,
 * and hides the harsh OS scrollbar.
 */
const AQUA_CARD_STYLES = `
  .cera-scroll {
    scrollbar-width: thin;
    scrollbar-color: rgba(11, 71, 87, 0.25) transparent;
  }
  .cera-scroll::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .cera-scroll::-webkit-scrollbar-track {
    background: transparent;
  }
  .cera-scroll::-webkit-scrollbar-thumb {
    background-color: rgba(11, 71, 87, 0.22);
    border-radius: 9999px;
  }
  .cera-scroll::-webkit-scrollbar-thumb:hover {
    background-color: rgba(11, 71, 87, 0.4);
  }

  .cera-aqua-scope {
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }

  /* Transform inner solid white cards into single frosted aqua glass cards */
  .cera-aqua-scope > div,
  .cera-aqua-scope .assignment-card,
  .cera-aqua-scope .fee-card,
  .cera-aqua-scope .timetable-card,
  .cera-aqua-scope .attendance-card,
  .cera-aqua-scope .event-card,
  .cera-aqua-scope .subject-card,
  .cera-aqua-scope .faculty-card,
  .cera-aqua-scope .cera-smart-help {
    background: rgba(255, 255, 255, 0.64) !important;
    backdrop-filter: blur(18px) !important;
    -webkit-backdrop-filter: blur(18px) !important;
    border: 1px solid rgba(255, 255, 255, 0.8) !important;
    border-radius: 20px !important;
    box-shadow: 0 18px 40px -22px rgba(0, 65, 85, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.85) !important;
    color: #06303b !important;
    margin: 0 !important;
    padding: 16px !important;
    max-width: 100% !important;
    width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    overflow-wrap: break-word !important;
    word-break: break-word !important;
  }

  @media (min-width: 640px) {
    .cera-aqua-scope > div,
    .cera-aqua-scope .assignment-card,
    .cera-aqua-scope .fee-card,
    .cera-aqua-scope .timetable-card,
    .cera-aqua-scope .attendance-card,
    .cera-aqua-scope .event-card,
    .cera-aqua-scope .subject-card,
    .cera-aqua-scope .faculty-card,
    .cera-aqua-scope .cera-smart-help {
      padding: 20px 22px !important;
    }
  }

  /* Ensure card inner wrappers scroll horizontally instead of clipping/overflowing */
  .cera-aqua-scope .timetable-scroll,
  .cera-aqua-scope .timetable-container,
  .cera-aqua-scope .table-container,
  .cera-aqua-scope .table-wrapper {
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    border-radius: 12px !important;
    scrollbar-width: thin;
    scrollbar-color: rgba(11, 71, 87, 0.28) transparent;
  }

  .cera-aqua-scope .timetable-scroll::-webkit-scrollbar,
  .cera-aqua-scope .timetable-container::-webkit-scrollbar,
  .cera-aqua-scope .table-container::-webkit-scrollbar,
  .cera-aqua-scope .table-wrapper::-webkit-scrollbar,
  .cera-aqua-scope table::-webkit-scrollbar {
    height: 6px;
    width: 6px;
  }
  .cera-aqua-scope .timetable-scroll::-webkit-scrollbar-thumb,
  .cera-aqua-scope .timetable-container::-webkit-scrollbar-thumb,
  .cera-aqua-scope .table-container::-webkit-scrollbar-thumb,
  .cera-aqua-scope .table-wrapper::-webkit-scrollbar-thumb,
  .cera-aqua-scope table::-webkit-scrollbar-thumb {
    background-color: rgba(11, 71, 87, 0.28);
    border-radius: 9999px;
  }

  /* Soften nested item cards so they feel airy and glassy */
  .cera-aqua-scope .assignment-item,
  .cera-aqua-scope .fee-detail-card,
  .cera-aqua-scope .event-item,
  .cera-aqua-scope .subject-item,
  .cera-aqua-scope .faculty-item,
  .cera-aqua-scope .period-item {
    background: rgba(255, 255, 255, 0.48) !important;
    border: 1px solid rgba(11, 71, 87, 0.1) !important;
    border-radius: 14px !important;
    box-shadow: none !important;
    padding: 12px 14px !important;
    overflow-wrap: break-word !important;
  }

  .cera-aqua-scope hr {
    border-color: rgba(11, 71, 87, 0.12) !important;
  }

  .cera-aqua-scope a.assignment-redirect,
  .cera-aqua-scope a.fee-redirect,
  .cera-aqua-scope a.timetable-redirect,
  .cera-aqua-scope a.attendance-redirect {
    background: #0b4757 !important;
    color: #ffffff !important;
    border-radius: 9999px !important;
    padding: 8px 18px !important;
    box-shadow: 0 8px 18px -8px rgba(11, 71, 87, 0.6) !important;
    border: none !important;
    text-decoration: none !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 6px !important;
    font-weight: 600 !important;
    font-size: 13px !important;
  }

  .cera-aqua-scope a.assignment-redirect:hover,
  .cera-aqua-scope a.fee-redirect:hover,
  .cera-aqua-scope a.timetable-redirect:hover,
  .cera-aqua-scope a.attendance-redirect:hover {
    background: #083542 !important;
  }

  .cera-aqua-scope table {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    border-collapse: collapse !important;
    font-size: 12.5px !important;
    border-radius: 12px !important;
    border: 1px solid rgba(11, 71, 87, 0.12) !important;
    scrollbar-width: thin;
    scrollbar-color: rgba(11, 71, 87, 0.28) transparent;
  }
  .cera-aqua-scope th {
    background: rgba(11, 71, 87, 0.1) !important;
    color: #06303b !important;
    white-space: nowrap !important;
    padding: 10px 12px !important;
    font-size: 12px !important;
  }
  .cera-aqua-scope td {
    padding: 10px 12px !important;
    vertical-align: top !important;
    min-width: 108px !important;
    border-color: rgba(11, 71, 87, 0.12) !important;
    overflow-wrap: break-word !important;
  }
  .cera-aqua-scope td:first-child,
  .cera-aqua-scope th:first-child {
    min-width: 96px !important;
    white-space: nowrap !important;
  }
  .cera-aqua-scope .timetable-footer,
  .cera-aqua-scope .assignment-footer,
  .cera-aqua-scope .fee-footer {
    margin-top: 12px !important;
    padding: 0 2px !important;
    font-size: 12px !important;
    color: rgba(6, 48, 59, 0.72) !important;
  }
`;

function ProfileSummaryCard({ raw }: { raw: string }) {
  let profile: Record<string, any> = {};
  try {
    profile = JSON.parse(raw);
  } catch {
    return null;
  }
  const data = profile.data || profile;
  return (
    <div className="w-full max-w-md rounded-[20px] border border-white/75 bg-white/60 p-4 text-[#06303b] shadow-[0_18px_40px_-22px_rgba(0,65,85,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 border-b border-[#0b4757]/10 pb-3">
        <div className="min-w-0">
          <h4 className="truncate text-base font-semibold">
            {data.full_name || data.name || "Your Profile"}
          </h4>
          <p className="truncate text-xs text-[#2c6878]">
            {[data.branch, formatSemester(data.semester), data.usn]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#0b4757]/10 px-2.5 py-1 text-[11px] font-semibold uppercase text-[#0b4757]">
          {data.role || "student"}
        </span>
      </div>
      {data.email && (
        <p className="mt-2.5 truncate text-xs text-[#0b4757]/85">
          <strong>Email:</strong> {data.email}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/profile/settings"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0b4757] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#083542]"
        >
          <FileText className="h-3.5 w-3.5" />
          Profile &amp; Resume
        </Link>
      </div>
    </div>
  );
}

export default function CERAPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const speakIfEnabled = (answer: string) => {
    if (!ttsEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isHtmlResponse(answer)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(answer.slice(0, 400));
      window.speechSynthesis.speak(utterance);
    } catch {
      // Non-fatal
    }
  };

  const sendQuery = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || !user || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      type: "text",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const { supabase } = await import("@/lib/supabase");
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/cera/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          userQuery: trimmed,
          userContext: {
            user_id: user.uid,
            role: user.role,
            branch: user.branch || "CSE",
            semester: user.semester || "1",
            full_name: user.displayName || "Student",
          },
          language: "en",
          theme: "light",
          voiceEnabled: ttsEnabled,
        }),
      });

      const data = await res.json();

      if (
        data?.success &&
        data.answer &&
        typeof data.answer === "object" &&
        data.answer.type === "profile_card"
      ) {
        setMessages((prev) => [
          ...prev,
          {
            id: `cera-${Date.now()}`,
            sender: "cera",
            text: JSON.stringify(data.answer),
            type: "profile_card",
            timestamp: new Date(),
          },
        ]);
      } else {
        const answerText =
          typeof data?.answer === "string"
            ? data.answer
            : "Sorry, I couldn't fetch that right now. Please try again.";
        setMessages((prev) => [
          ...prev,
          {
            id: `cera-${Date.now()}`,
            sender: "cera",
            text: answerText,
            type: "text",
            timestamp: new Date(),
          },
        ]);
        speakIfEnabled(answerText);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `cera-err-${Date.now()}`,
          sender: "cera",
          text: "Network error while contacting CERA. Please check your connection and try again.",
          type: "text",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="fixed inset-0 z-10 flex h-[100dvh] w-full items-center justify-center bg-[#7fd3e3] text-[#0b4757]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b4757]/25 border-t-[#0b4757]" />
          <p className="text-sm font-medium">Loading CERA...</p>
        </div>
      </div>
    );
  }

  const actionsSlot = (
    <>
      <button
        type="button"
        onClick={() => setTtsEnabled((v) => !v)}
        aria-label={ttsEnabled ? "Disable voice" : "Enable voice"}
        title={ttsEnabled ? "Voice On" : "Voice Off"}
        className={`grid h-9 w-9 place-items-center rounded-full transition ${
          ttsEnabled
            ? "bg-[#0b4757]/15 text-[#0b4757]"
            : "text-[#0b4757]/70 hover:bg-white/50 hover:text-[#0b4757]"
        }`}
      >
        {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>

      {messages.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setMessages([]);
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
              window.speechSynthesis.cancel();
            }
          }}
          aria-label="Clear chat"
          title="Clear chat"
          className="grid h-9 w-9 place-items-center rounded-full text-[#0b4757]/70 transition hover:bg-white/50 hover:text-[#0b4757]"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </>
  );

  const suggestionsSlot = (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      {QUICK_PROMPTS.map((item) => (
        <button
          key={item.label}
          type="button"
          disabled={isSending}
          onClick={() => void sendQuery(item.query)}
          className="rounded-full border border-white/70 bg-white/45 px-3 py-1.5 text-xs font-medium text-[#06303b] shadow-sm backdrop-blur-md transition hover:bg-white/75 active:scale-95 disabled:opacity-50 sm:px-3.5 sm:text-[13px]"
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  const messagesSlot = (
    <div className="flex flex-col gap-3 px-1 sm:gap-4 sm:px-2">
      {messages.map((msg) => {
        const isUser = msg.sender === "user";
        const isCard = !isUser && msg.type === "text" && isHtmlResponse(msg.text);

        return (
          <div
            key={msg.id}
            className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
          >
            {!isUser && (
              <img
                src="/chatbot-icon.png"
                alt="CERA"
                className="hidden h-7 w-7 shrink-0 rounded-full border border-white/80 object-cover shadow-sm sm:block"
              />
            )}

            {isUser ? (
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0b4757]/90 px-4 py-2.5 text-sm text-white shadow-[0_10px_24px_-12px_rgba(0,60,80,0.6)] backdrop-blur-md sm:max-w-[70%] sm:text-[15px]">
                {msg.text}
              </div>
            ) : msg.type === "profile_card" ? (
              <div className="w-full max-w-[95%] sm:max-w-[80%]">
                <ProfileSummaryCard raw={msg.text} />
              </div>
            ) : isCard ? (
              <div
                className="cera-aqua-scope w-full max-w-[96%] sm:max-w-[88%]"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(msg.text) }}
              />
            ) : (
              <div
                className="max-w-[88%] rounded-2xl rounded-bl-sm border border-white/75 bg-white/60 px-4 py-2.5 text-sm text-[#06303b] shadow-[0_12px_28px_-16px_rgba(0,60,80,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl sm:max-w-[75%] sm:text-[15px]"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(formatPlainText(msg.text)) }}
              />
            )}
          </div>
        );
      })}

      {isSending && (
        <div className="flex items-center gap-2">
          <img
            src="/chatbot-icon.png"
            alt="CERA"
            className="hidden h-7 w-7 shrink-0 rounded-full border border-white/80 object-cover shadow-sm sm:block"
          />
          <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/75 bg-white/60 px-4 py-3 text-xs font-medium text-[#0b4757] shadow-md backdrop-blur-xl">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0b4757]/60 [animation-delay:-0.2s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0b4757]/60 [animation-delay:-0.1s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0b4757]/60" />
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );

  return (
    <>
      <style>{AQUA_CARD_STYLES}</style>
      <AquariumPrompt
        title={`Hi ${user.displayName?.split(" ")[0] || "there"}, what's on your mind?`}
        subtitle="Ask about timetable, assignments, attendance, fees, subjects, faculty, or events."
        placeholder="Ask CERA anything..."
        fish={26}
        value={inputText}
        onValueChange={setInputText}
        onSubmit={(q) => void sendQuery(q)}
        isSending={isSending}
        hasMessages={messages.length > 0}
        messagesSlot={messagesSlot}
        suggestionsSlot={suggestionsSlot}
        actionsSlot={actionsSlot}
      />
    </>
  );
}
