"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2, Volume2, VolumeX, FileText } from "lucide-react";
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

const formatPlainText = (text: string) =>
  text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, '<code class="rounded bg-black/10 px-1.5 py-0.5 font-mono text-xs">$1</code>')
    .replace(/\n/g, "<br>");

const isHtmlResponse = (text: string) =>
  /<(?:style|div|table|section|article|ul|ol)\b/i.test(text);

function ProfileSummaryCard({ raw }: { raw: string }) {
  let profile: Record<string, any> = {};
  try {
    profile = JSON.parse(raw);
  } catch {
    return null;
  }
  const data = profile.data || profile;
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/80 p-4 text-[#06303b] shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 border-b border-[#0b4757]/10 pb-3">
        <div className="min-w-0">
          <h4 className="truncate text-base font-semibold">
            {data.full_name || data.name || "Your Profile"}
          </h4>
          <p className="truncate text-xs text-[#2c6878]">
            {[data.branch, data.semester ? `Sem ${data.semester}` : null, data.usn]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#0b4757]/10 px-2.5 py-1 text-[11px] font-semibold uppercase text-[#0b4757]">
          {data.role || "student"}
        </span>
      </div>
      {data.email && (
        <p className="mt-2.5 truncate text-xs text-[#0b4757]/80">
          <strong>Email:</strong> {data.email}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/profile/settings"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b4757] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#083542]"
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

  const dashboardHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "faculty"
        ? "/faculty"
        : user?.role === "alumni"
          ? "/alumni"
          : "/student";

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
      const res = await fetch("/api/cera/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

      if (data?.success && data.answer && typeof data.answer === "object" && data.answer.type === "profile_card") {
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
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#7fd3e3] text-[#0b4757]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b4757]/25 border-t-[#0b4757]" />
          <p className="text-sm font-medium">Loading CERA...</p>
        </div>
      </div>
    );
  }

  const header = (
    <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-2xl border border-white/60 bg-white/45 px-3 py-2 shadow-[0_8px_24px_-16px_rgba(0,60,80,.45)] backdrop-blur-xl sm:px-4">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link
          href={dashboardHref as any}
          aria-label="Back to dashboard"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/60 text-[#0b4757] transition hover:bg-white/90"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <img
          src="/chatbot-icon.png"
          alt="CERA"
          className="h-8 w-8 shrink-0 rounded-full border border-white/80 object-cover sm:h-9 sm:w-9"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#06303b] sm:text-base">
            CERA Assistant
          </p>
          <p className="truncate text-[11px] text-[#2c6878]">
            {[user.displayName || "Student", user.branch, user.semester ? `Sem ${user.semester}` : null]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setTtsEnabled((v) => !v)}
          aria-label={ttsEnabled ? "Disable voice" : "Enable voice"}
          title={ttsEnabled ? "Voice On" : "Voice Off"}
          className={`grid h-9 w-9 place-items-center rounded-full transition ${
            ttsEnabled
              ? "bg-[#0b4757] text-white"
              : "bg-white/60 text-[#0b4757] hover:bg-white/90"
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
            className="grid h-9 w-9 place-items-center rounded-full bg-white/60 text-[#0b4757] transition hover:bg-white/90"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  const suggestionsSlot = (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      {QUICK_PROMPTS.map((item) => (
        <button
          key={item.label}
          type="button"
          disabled={isSending}
          onClick={() => void sendQuery(item.query)}
          className="rounded-full border border-white/65 bg-white/45 px-3 py-1.5 text-xs font-medium text-[#06303b] shadow-sm backdrop-blur-md transition hover:bg-white/75 active:scale-95 disabled:opacity-50 sm:px-3.5 sm:text-[13px]"
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  const messagesSlot = (
    <div className="flex flex-col gap-3 px-0.5 sm:gap-4">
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
                className="hidden h-7 w-7 shrink-0 rounded-full border border-white/80 object-cover sm:block"
              />
            )}

            {isUser ? (
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0b4757] px-4 py-2.5 text-sm text-white shadow-md sm:max-w-[70%] sm:text-[15px]">
                {msg.text}
              </div>
            ) : msg.type === "profile_card" ? (
              <div className="w-full max-w-[95%] sm:max-w-[80%]">
                <ProfileSummaryCard raw={msg.text} />
              </div>
            ) : isCard ? (
              <div className="w-full max-w-[96%] overflow-x-auto rounded-2xl rounded-bl-sm border border-white/75 bg-white/85 p-2 shadow-lg backdrop-blur-md sm:max-w-[85%] sm:p-3">
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(msg.text) }} />
              </div>
            ) : (
              <div
                className="max-w-[88%] rounded-2xl rounded-bl-sm border border-white/70 bg-white/75 px-4 py-2.5 text-sm text-[#06303b] shadow-md backdrop-blur-md sm:max-w-[75%] sm:text-[15px]"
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
            className="hidden h-7 w-7 shrink-0 rounded-full border border-white/80 object-cover sm:block"
          />
          <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/70 bg-white/75 px-4 py-3 text-xs font-medium text-[#0b4757] shadow-md backdrop-blur-md">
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
      header={header}
      messagesSlot={messagesSlot}
      suggestionsSlot={suggestionsSlot}
    />
  );
}
