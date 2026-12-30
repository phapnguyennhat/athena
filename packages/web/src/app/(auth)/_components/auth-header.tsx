import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { Owl } from '@/components/owl/owl';
import { PageTitle } from '@/components/page-title';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

export function AuthHeader({ mode, verifying, email }: { mode: 'sign-in' | 'sign-up'; verifying: boolean; email: string }) {
  const signingUp = mode === 'sign-up';
  return (
    <>
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="icon">
          <Link href="/welcome" aria-label="Quay lại">
            <ArrowLeft />
          </Link>
        </Button>
        <ThemeToggle />
      </div>
      <div className="flex flex-col items-center gap-1 text-center">
        <Owl mood={verifying ? 'encourage' : 'idle'} size={140} />
        <PageTitle>{verifying ? 'Nhập mã xác minh' : signingUp ? 'Tạo tài khoản' : 'Đăng nhập'}</PageTitle>
        <p className="text-muted-foreground">
          {verifying
            ? `Chúng tôi đã gửi mã 6 số tới ${email}.`
            : signingUp
              ? 'Làm quen một chút, rồi mình học cùng nhau.'
              : 'Tiếp tục lộ trình bạn đã bắt đầu.'}
        </p>
      </div>
    </>
  );
}
