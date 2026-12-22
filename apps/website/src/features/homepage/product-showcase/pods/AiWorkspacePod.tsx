"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { Input } from "@/components/Input";
import { Spinner } from "@/components/Spinner";

export interface AiWorkspacePodProps {
  onInteraction?: (action: string) => void;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    role: "assistant",
    content: "Hi — I'm Northwind AI's support assistant. Ask me anything about your account.",
  },
  { id: "2", role: "user", content: "Why was my last invoice higher than usual?" },
  {
    id: "3",
    role: "assistant",
    content:
      "Your usage crossed the 10,000 API call tier on March 3rd. Here's the breakdown from your billing page.",
  },
];

/** Sample questions with their answers; `match` also catches the same question typed another way. */
const SAMPLE_ANSWERS = [
  {
    question: "Which plan am I on?",
    match: /plan|tier|subscription/i,
    answer: "You're on Growth: 10,000 API calls a month, billed on the 1st.",
  },
  {
    question: "How do I add a teammate?",
    match: /team|invite|user|member/i,
    answer: "Open Settings, then Team, and choose Invite. They get an email with a sign-in link.",
  },
  {
    question: "Can I talk to a person?",
    match: /person|human|agent|support|call/i,
    answer: "Yes. I've passed this chat to the support team, so you won't have to repeat yourself.",
  },
];

const UNKNOWN_ANSWER =
  "I only know a few sample answers in this demo. Try one of the questions below.";

function answerFor(question: string) {
  return SAMPLE_ANSWERS.find(({ match }) => match.test(question))?.answer ?? UNKNOWN_ANSWER;
}

/** Northwind AI's support workspace — a real, working chat over mock data (CLAUDE.md Part 14). */
export function AiWorkspacePod({ onInteraction }: AiWorkspacePodProps) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view, inside the chat only.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, isThinking]);

  function handleSend(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isThinking) return;

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: trimmed },
    ]);
    setDraft("");
    setIsThinking(true);
    onInteraction?.("message_sent");

    setTimeout(() => {
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", content: answerFor(trimmed) },
      ]);
      setIsThinking(false);
    }, 900);
  }

  return (
    <Card className="flex h-[27rem] flex-col">
      <Card.Header>
        <p className="text-foreground font-medium">Northwind AI — Support Workspace</p>
      </Card.Header>
      <div
        ref={listRef}
        role="log"
        aria-label="Conversation"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 pb-4"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === "user"
                ? "bg-accent text-accent-foreground ml-auto max-w-[80%] rounded-lg px-3 py-2 text-sm"
                : "bg-surface-raised text-foreground mr-auto max-w-[80%] rounded-lg px-3 py-2 text-sm"
            }
          >
            {message.content}
          </div>
        ))}
        {isThinking && (
          <div className="text-muted flex items-center gap-2 text-sm">
            <Spinner size="xs" />
            Thinking…
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2 px-6 pb-4">
        {SAMPLE_ANSWERS.map(({ question }) => (
          <Button key={question} size="sm" variant="outline" onClick={() => handleSend(question)}>
            {question}
          </Button>
        ))}
      </div>
      <Card.Footer className="p-4">
        <Input
          aria-label="Ask the assistant"
          placeholder="Ask a question..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleSend(draft);
          }}
        />
        <Button size="icon" aria-label="Send message" onClick={() => handleSend(draft)}>
          <Icon icon={Send} size="sm" />
        </Button>
      </Card.Footer>
    </Card>
  );
}
