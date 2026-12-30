import { getJob, type JobStatus } from '@/lib/learning-paths-api';

const POLL_MS = 2500;

type Settled = { status: 'succeeded' | 'failed'; resultId: string | null; errorCode: string | null };

/**
 * Calls `onSettled` once, when the job succeeds or fails; returns the unsubscribe.
 * Polls instead of using the app's socket: the socket wants the access token, which the browser never holds.
 */
export function watchJob(jobId: string, onSettled: (job: Settled) => void): () => void {
  let done = false;
  let timer: ReturnType<typeof setTimeout>;
  const check = async () => {
    let status: JobStatus | undefined;
    try {
      const job = await getJob(jobId);
      status = job.status;
      if (!done && (job.status === 'succeeded' || job.status === 'failed')) {
        done = true;
        onSettled({ status: job.status, resultId: job.resultId, errorCode: job.errorCode });
      }
    } catch {
      // The next tick retries.
    }
    if (!done && status !== 'succeeded' && status !== 'failed') timer = setTimeout(check, POLL_MS);
  };
  check();
  return () => {
    done = true;
    clearTimeout(timer);
  };
}
