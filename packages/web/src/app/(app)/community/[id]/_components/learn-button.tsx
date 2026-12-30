import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { copyCommunityPath } from '@/api/community';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';

export function LearnButton({ courseId, copiedPathId }: { courseId: string; copiedPathId: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const learn = async () => {
    if (copiedPathId) return router.push(`/paths/${copiedPathId}`);
    setBusy(true);
    try {
      const { id } = await copyCommunityPath(courseId);
      router.push(`/paths/${id}`);
    } catch (e) {
      toast.error(describeError(e));
      setBusy(false);
    }
  };

  return (
    <Button size="xl" className="w-full" disabled={busy} onClick={learn}>
      {copiedPathId ? 'Tiếp tục học' : 'Học khoá này'}
    </Button>
  );
}
