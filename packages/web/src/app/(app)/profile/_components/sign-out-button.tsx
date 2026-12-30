import { toast } from 'sonner';

import { signOut } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';

export function SignOutButton() {
  const leave = async () => {
    try {
      await signOut();
      window.location.assign(new URL('/welcome', window.location.origin));
    } catch (e) {
      toast.error(describeError(e));
    }
  };
  return (
    <Button variant="outline" size="xl" className="w-full" onClick={leave}>
      Đăng xuất
    </Button>
  );
}
