'use client';

import { useId, type ComponentProps } from 'react';

import { ErrorText } from '@/components/form/error-text';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
