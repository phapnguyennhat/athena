'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useId, type ComponentProps, type ReactNode } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-3xl font-black tracking-tight text-balance">{children}</h1>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-xl font-extrabold">{children}</h2>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm font-semibold">
      <ArrowLeft className="size-4" />
      {children}
    </Link>
  );
}

export function Retry({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <p className="text-muted-foreground">Chưa tải được. Kiểm tra mạng rồi thử lại.</p>
      <Button variant="outline" onClick={onClick}>
        Thử lại
      </Button>
    </div>
  );
}

export function Loading({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4">
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-28 w-full rounded-3xl" />
      <Skeleton className="h-28 w-full rounded-3xl" />
    </div>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  return <Progress value={total ? (done / total) * 100 : 0} aria-label={`${done} trên ${total} bài`} />;
}

export function ErrorText({ id, children }: { id?: string; children?: ReactNode }) {
  return children ? (
    <p id={id} aria-live="polite" className="text-tint-ink text-sm">
      {children}
    </p>
  ) : null;
}

/** Labelled input with its error; spread `register(name)` into it. */
export function Field({ label, error, ...props }: ComponentProps<'input'> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

export function Confirm({
  trigger,
  title,
  description,
  action,
  onConfirm,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Huỷ</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
