import type { LessonMessage } from '@/api/learning';

export function MessageList({ messages }: { messages: LessonMessage[] }) {
  return (
    <ol aria-live="polite" className="flex flex-col gap-3">
      {messages.map((m, i) => (
        <li
          key={i}
          className={`max-w-[85%] rounded-3xl px-4 py-2.5 whitespace-pre-line ${m.role === 'user' ? 'bg-tint text-on-tint self-end rounded-br-md' : 'bg-card self-start rounded-bl-md border'}`}>
          {m.content}
        </li>
      ))}
    </ol>
  );
}
