import { ApiError } from '@/api/client';
import { getCurrentConversation, startConversation } from '@/api/learning-paths';
import { describeError } from '@/lib/errors';

export type Step = 'loading' | 'chat' | 'matches' | 'generating' | 'review';
/** An API error or a failed job's code; anything else (e.g. network) falls back to the generic copy. */
export type Failure = { status?: number; code?: string | null };

export const currentConversation = async () => (await getCurrentConversation()) ?? (await startConversation());
export const toFailure = (e: unknown): Failure => (e instanceof ApiError ? e : {});
export const describe = (f: Failure) => describeError(f instanceof ApiError ? f : f.code ? { code: f.code } : new TypeError());
/** These errors are only fixed by a fresh conversation. */
export const needsRestart = (e: Failure | null) => e?.code === 'CONVERSATION_LIMIT' || e?.code === 'CONVERSATION_CLOSED';
