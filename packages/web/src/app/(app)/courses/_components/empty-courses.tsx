import Link from 'next/link';

import { Button } from '@/components/ui/button';

export function EmptyCourses() {
  return (
    <>
      <p className="text-muted-foreground">Bạn chưa có lộ trình nào.</p>
      <Button asChild size="xl">
        <Link href="/new-path">Tạo lộ trình với AI</Link>
      </Button>
    </>
  );
}
