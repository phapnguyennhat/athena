import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm font-semibold">
      <ArrowLeft className="size-4" />
      {children}
    </Link>
  );
}
