'use client';

import { toast } from 'sonner';

import { Avatar } from '@/components/avatar';
import { Loading, PageTitle, Retry, SectionTitle } from '@/components/common';
import { ChangePasswordSection, DeleteAccountSection, EditProfileForm } from '@/components/profile-forms';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/auth-api';
import { describeError } from '@/lib/errors';
import { getDashboard, getMe } from '@/lib/learning-api';
import { useLoad } from '@/lib/use-load';

export default function ProfilePage() {
  const { data, setData, error, reload } = useLoad(() => Promise.all([getMe(), getDashboard()]));

  const leave = async () => {
    try {
      await signOut();
      window.location.assign(new URL('/welcome', window.location.origin));
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  return (
    <>
      <PageTitle>Hồ sơ</PageTitle>
      {!data ? (
        error ? <Retry onClick={reload} /> : <Loading />
      ) : (
        <>
          <div className="flex items-center gap-4">
            <Avatar me={data[0]} onChange={(me) => setData((d) => d && [me, d[1]])} />
            <div className="min-w-0">
              <p className="text-2xl font-extrabold">{data[0].fullName}</p>
              <p className="text-muted-foreground truncate">{data[0].email}</p>
            </div>
          </div>
          <section className="space-y-2">
            <SectionTitle>Hành trình học</SectionTitle>
            <dl className="bg-card divide-y rounded-2xl border px-4">
              {[
                ['Chuỗi hiện tại', `${data[1].streak.current} ngày`],
                ['Kỷ lục', `${data[1].streak.longest} ngày`],
                ['Bài đã học', data[1].totals.completedLessons],
                ['Lần làm bài kiểm tra', data[1].totals.quizAttempts],
                ['Lộ trình', data[1].totals.paths],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-3">
                  <dt>{label}</dt>
                  <dd className="text-muted-foreground font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <EditProfileForm me={data[0]} onSaved={(me) => setData((d) => d && [me, d[1]])} />
          <ChangePasswordSection />
          <DeleteAccountSection />
        </>
      )}
      {/* The sidebar with its toggle is hidden on phones. */}
      <div className="flex items-center justify-between md:hidden">
        <span>Giao diện</span>
        <ThemeToggle />
      </div>
      <Button variant="outline" size="xl" className="w-full" onClick={leave}>
        Đăng xuất
      </Button>
    </>
  );
}
