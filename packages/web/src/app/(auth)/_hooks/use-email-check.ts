import { useEffect, useState } from 'react';

import { checkEmail } from '@/api/auth';
import { signUpSchema } from '@/schemas/auth';

/** Looks the address up once it is a valid email and typing has paused. */
export function useEmailCheck(email: string, enabled: boolean) {
  const [checked, setChecked] = useState<{ email: string; taken: boolean } | null>(null);
  const parsed = signUpSchema.shape.email.safeParse(email);
  const toCheck = enabled && parsed.success ? parsed.data : null;

  useEffect(() => {
    if (!toCheck || checked?.email === toCheck) return;
    const abort = new AbortController();
    let stale = false;
    const debounce = setTimeout(async () => {
      let found = false;
      try {
        ({ taken: found } = await checkEmail(toCheck, AbortSignal.any([abort.signal, AbortSignal.timeout(5000)])));
      } catch {
        // A failed check must not block sign-up: the server still answers 409 for a taken email.
      }
      if (!stale) setChecked({ email: toCheck, taken: found });
    }, 500);
    return () => {
      stale = true;
      clearTimeout(debounce);
      abort.abort();
    };
  }, [toCheck, checked]);

  return {
    checking: !!toCheck && checked?.email !== toCheck,
    taken: !!toCheck && checked?.email === toCheck && checked.taken,
  };
}
