import Link from 'next/link';

import { Owl } from '@/components/owl/owl';
import { Button } from '@/components/ui/button';

export function WelcomeHero() {
  return (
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
  );
}
