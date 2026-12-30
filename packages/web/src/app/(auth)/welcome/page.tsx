import Link from 'next/link';

import { Owl } from '@/components/owl';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

const STEPS = [
  ['Nói mục tiêu, nhận lộ trình.', 'Athena chia chủ đề thành module và bài học ngắn, theo trình độ của bạn.'],
  ['Bài học vừa đủ ngắn.', 'Lý thuyết, ví dụ và ý chính. Kèm video tham khảo khi tìm được.'],
  ['Quiz để biết mình đã hiểu.', 'Câu hỏi bám sát bài học, có giải thích ngay sau khi trả lời.'],
  ['Học mỗi ngày, giữ chuỗi.', 'Xong một bài hoặc một quiz là tính một ngày học. Tiến độ luôn hiện rõ.'],
];

export default function WelcomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-10 px-5 py-4">
      <header className="flex items-center justify-between">
        <span className="text-xl font-black">Athena</span>
        <ThemeToggle />
      </header>
      <div className="grid flex-1 items-center gap-10 md:grid-cols-2">
        <div className="space-y-5">
          <Owl mood="teach" size={160} flip />
          <h1 className="text-4xl font-black tracking-tight text-balance md:text-5xl">
            Người bạn học AI, theo mục tiêu của chính bạn.
          </h1>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl">
              <Link href="/sign-up">Tạo tài khoản</Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/sign-in">Đăng nhập</Link>
            </Button>
          </div>
        </div>
        <ol className="space-y-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="bg-card rounded-3xl border p-5">
              <p className="text-tint-ink text-sm font-bold">Bước {i + 1}</p>
              <h2 className="text-lg font-extrabold">{title}</h2>
              <p className="text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
