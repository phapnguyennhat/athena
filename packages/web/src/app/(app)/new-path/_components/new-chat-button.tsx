import { SquarePen } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';

/** Takes every button prop: the confirm dialog injects its own onClick and ref. */
export function NewChatButton(props: ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon" aria-label="Cuộc trò chuyện mới" {...props}>
      <SquarePen />
    </Button>
  );
}
