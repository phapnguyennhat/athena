import Link from 'next/link';

import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';

export function FirstPathCard() {
  return (
    <section className="bg-card space-y-3 rounded-3xl border p-5">
      <SectionTitle>Bắt đầu lộ trình đầu tiên</SectionTitle>
      <p className="text-muted-foreground">Kể cho AI bạn muốn học gì, AI sẽ soạn lộ trình theo trình độ và thời gian của bạn.</p>
      <Button asChild size="xl" className="w-full">
        <Link href="/new-path">Tạo lộ trình</Link>
      </Button>
    </section>
  );
}
