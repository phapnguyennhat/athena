import { ChatInput } from '@/components/chat-input';
import { Owl } from '@/components/owl/owl';
import { Button } from '@/components/ui/button';

import { needsRestart } from '../_hooks/conversation';
import type { useNewPath } from '../_hooks/use-new-path';
import { ChatHeader } from './chat-header';
import { Notes } from './notes';
import { QuickReplies } from '@/components/quick-replies';

export function ChatStep({ flow }: { flow: ReturnType<typeof useNewPath> }) {
  const { messages, prefs, ready, sending, text } = flow;
  const question = messages.findLast((m) => m.role === 'assistant');
  // Once ready the generate button is the only suggested action.
  const options = sending || ready ? [] : (question?.quickReplies ?? []);
  const hint = ready ? 'Muốn đổi gì? Nhắn cho Cú…' : !options.length ? 'Trả lời Cú…' : prefs.topic ? 'Hoặc tự mô tả…' : 'Hoặc gõ chủ đề khác…';

  return (
    <>
      <ChatHeader started={messages.some((m) => m.role === 'user')} sending={sending} onRestart={flow.restart} />
      <Notes p={prefs} />
      <div className="flex items-end gap-1">
        {/* Mirrored while asking, so the ruler points at the question. */}
        <Owl mood={sending ? 'note' : 'teach'} size={116} flip={!sending} />
        <p aria-live="polite" className="bg-card mb-4 flex-1 rounded-2xl rounded-bl-md border-2 p-3.5 text-lg font-bold">
          {sending ? 'Cú đang nghĩ…' : question?.content}
        </p>
      </div>
      {sending ? (
        <p className="bg-tint text-on-tint ml-auto w-fit max-w-[82%] rounded-3xl rounded-br-md px-4 py-2.5">
          {messages.at(-1)?.content}
        </p>
      ) : null}
      <QuickReplies options={options} onPick={flow.send} />
      {needsRestart(flow.error) ? (
        <Button variant="ghost" onClick={flow.restart}>
          Bắt đầu lại
        </Button>
      ) : null}
      {ready ? (
        <Button size="xl" className="w-full" disabled={sending || flow.checking} onClick={flow.offer}>
          Tạo lộ trình
        </Button>
      ) : null}
      <ChatInput
        value={text}
        onChange={flow.setText}
        onSend={() => flow.send(text)}
        disabled={!text.trim() || sending}
        placeholder={hint}
        label="Tin nhắn"
      />
    </>
  );
}
