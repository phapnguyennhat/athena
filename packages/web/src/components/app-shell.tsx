'use client';

import { BookOpen, House, Plus, User, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { ThemeToggle } from '@/components/theme-toggle';
import { getMe, updateTimezone } from '@/lib/learning-api';

const NAV = [
  { href: '/', label: 'Trang chủ', icon: House },
  { href: '/courses', label: 'Khoá học', icon: BookOpen },
  { href: '/new-path', label: 'Tạo', icon: Plus },
  { href: '/community', label: 'Cộng đồng', icon: Users },
  { href: '/profile', label: 'Hồ sơ', icon: User },
];

/** Streak days are counted in the user's timezone: keep the server's copy in step with the device, silently. */
async function syncTimezone() {
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!device) return;
  const me = await getMe();
  if (me.timezone !== device) await updateTimezone(device);
}

/** A sidebar from `md` up, a bottom bar on phones. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    syncTimezone().catch(() => undefined);
  }, []);
  return (
    <div className="md:flex">
      <nav
        aria-label="Điều hướng chính"
        className="bg-card fixed inset-x-0 bottom-0 z-20 flex justify-around border-t p-1 md:sticky md:top-0 md:h-dvh md:w-56 md:shrink-0 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-4">
        <span className="mb-4 hidden px-3 text-2xl font-black md:block">Athena</span>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`hover:bg-muted flex min-w-14 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-xs font-semibold md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-base ${active ? 'text-tint-ink' : 'text-muted-foreground'}`}>
              <Icon className="size-5" />
              {label}
            </Link>
          );
        })}
        <div className="mt-auto hidden md:block">
          <ThemeToggle />
        </div>
      </nav>
      <main className="min-w-0 flex-1 px-5 pt-6 pb-24 md:pb-10">
        <div className="mx-auto w-full max-w-3xl space-y-6">{children}</div>
      </main>
    </div>
  );
}
