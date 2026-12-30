'use client';

import { ArrowUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

/** Enter sends, Shift+Enter breaks the line. */
export function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  placeholder,
  label,
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled: boolean;
  placeholder: string;
  label: string;
  maxLength?: number;
}) {
  return (
    <form
      className="bg-card sticky bottom-20 flex items-end gap-2 rounded-3xl border p-1.5 md:bottom-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}>
      <Textarea
        rows={1}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // isComposing: Enter that only commits a Vietnamese IME candidate must not send.
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSend();
          }
        }}
        className="max-h-32 min-h-10 resize-none border-0 bg-transparent text-base shadow-none focus-visible:ring-0 dark:bg-transparent"
      />
      <Button type="submit" size="icon" aria-label="Gửi" disabled={disabled}>
        <ArrowUp />
      </Button>
    </form>
  );
}
