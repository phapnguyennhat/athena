import { useEffect } from 'react';
import { toast } from 'sonner';

import { generateLesson, getLesson } from '@/api/learning';
import { useLoad } from '@/hooks/use-load';
import { describeError } from '@/lib/errors';
import { watchJob } from '@/lib/watch-job';

export function useLesson(id: string) {
  const { data: lesson, setData, error, reload } = useLoad(async () => {
    const l = await getLesson(id);
    // Content is generated on first open; a failed job waits for "Thử lại" instead of re-running on every visit.
    return !l.content && !l.contentJob ? { ...l, contentJob: await generateLesson(id) } : l;
  });

  const job = lesson && !lesson.content ? lesson.contentJob : null;
  const pending = job && (job.status === 'queued' || job.status === 'running') ? job.id : null;

  useEffect(() => {
    if (!pending) return;
    return watchJob(pending, async (j) => {
      if (j.status === 'failed') {
        setData((l) => (l?.contentJob ? { ...l, contentJob: { ...l.contentJob, status: 'failed', errorCode: j.errorCode } } : l));
        toast.error(describeError(j.errorCode));
        return;
      }
      try {
        setData(await getLesson(id));
      } catch (e) {
        toast.error(describeError(e));
      }
    });
  }, [pending, id, setData]);

  const retry = async () => {
    try {
      const j = await generateLesson(id);
      setData((l) => (l ? { ...l, contentJob: j } : l));
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  return { lesson, error, reload, retry, generating: pending !== null, errorCode: job?.errorCode };
}
