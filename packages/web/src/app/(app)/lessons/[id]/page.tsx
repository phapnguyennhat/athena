'use client';

import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { BackLink, Loading, PageTitle, Retry, SectionTitle } from '@/components/common';
import { Owl } from '@/components/owl';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { generateLesson, getLesson, type Lesson } from '@/lib/learning-api';
import { useLoad } from '@/lib/use-load';
import { watchJob } from '@/lib/watch-job';

/** Monospace only for code-like examples; prose reads badly in a fixed-width font. */
const looksLikeCode = (t: string) => /[;{}=<>]|\b(SELECT|FROM|WHERE|function|const|def|class|import|return)\b|^ {2,}/m.test(t);

function Videos({ lesson }: { lesson: Lesson }) {
  const [picked, setPicked] = useState(0);
  const current = lesson.videos[picked];
  if (!current) {
    return (
      <Button asChild variant="outline" size="xl">
        <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(lesson.searchQuery)}`} target="_blank" rel="noreferrer">
          Tìm video trên YouTube
        </a>
      </Button>
    );
  }
  return (
    <>
      <iframe
        key={current.videoId}
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(current.videoId)}`}
        title={current.title}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded-2xl border"
      />
      {lesson.videos.length > 1 ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {lesson.videos.map((v, i) => (
            <button
              key={v.videoId}
              type="button"
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
              className={`bg-card w-56 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 text-left ${i === picked ? 'border-tint' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, already small. */}
              <img src={`https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`} alt="" className="aspect-video w-full object-cover" />
              <span className="block p-2.5">
                <span className="line-clamp-2 text-sm font-semibold">{v.title}</span>
                {v.channel ? <span className="text-muted-foreground block truncate text-xs">{v.channel}</span> : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}

function Content({ lesson }: { lesson: Lesson }) {
  const c = lesson.content!;
  return (
    <article className="space-y-6 leading-7">
      <p className="text-lg">{c.intro}</p>
      {c.sections.map((s, i) => (
        <section key={i} className="space-y-2">
          <SectionTitle>{s.heading}</SectionTitle>
          <p className="whitespace-pre-line">{s.body}</p>
          {s.example ? (
            <div className="bg-muted rounded-2xl border p-4">
              <p className="text-muted-foreground text-xs font-bold tracking-wide">VÍ DỤ</p>
              <p className={`whitespace-pre-wrap ${looksLikeCode(s.example) ? 'overflow-x-auto font-mono text-sm' : ''}`}>{s.example}</p>
            </div>
          ) : null}
        </section>
      ))}
      <section className="bg-card rounded-3xl border p-5">
        <h2 className="text-lg font-bold">Ghi nhớ</h2>
        <ul className="marker:text-tint-ink list-disc pl-5">
          {c.takeaways.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </section>
      {c.practice ? (
        <section className="bg-muted rounded-3xl p-5">
          <h2 className="text-muted-foreground text-sm font-bold tracking-wide">THỰC HÀNH</h2>
          <p className="whitespace-pre-line">{c.practice}</p>
        </section>
      ) : null}
      <section className="space-y-3">
        <SectionTitle>Video tham khảo</SectionTitle>
        <Videos lesson={lesson} />
      </section>
    </article>
  );
}

function LessonView({ id }: { id: string }) {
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

  if (!lesson) return error ? <Retry onClick={reload} /> : <Loading />;

  const retry = async () => {
    try {
      const j = await generateLesson(id);
      setData((l) => (l ? { ...l, contentJob: j } : l));
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  return (
    <>
      <BackLink href={`/paths/${lesson.path.id}`}>{lesson.path.title}</BackLink>
      <div>
        <p className="text-muted-foreground text-sm font-semibold">{lesson.moduleTitle}</p>
        <PageTitle>{lesson.title}</PageTitle>
        {lesson.status === 'completed' ? (
          <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm font-semibold">
            <CircleCheck className="size-4" /> Đã hoàn thành
          </p>
        ) : null}
      </div>
      {lesson.content ? (
        <>
          <Content lesson={lesson} />
          <Link href={`/lessons/${id}/ask`} className="bg-card hover:border-tint flex items-center gap-3 rounded-3xl border p-3">
            <Owl mood="teach" size={72} />
            <span className="font-bold">Hỏi Cú Athena về bài này</span>
          </Link>
          {lesson.status !== 'completed' && lesson.path.status === 'active' ? (
            <p className="text-muted-foreground text-center text-sm">Trả lời đúng hết bài kiểm tra để hoàn thành bài.</p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild size="xl" className="flex-1" variant={lesson.status === 'completed' ? 'outline' : 'default'}>
              <Link href={`/lessons/${id}/quiz`}>{lesson.quiz?.lastAttempt ? 'Kiểm tra lại' : 'Làm bài kiểm tra'}</Link>
            </Button>
            {lesson.next ? (
              <Button asChild size="xl" className="flex-1" variant={lesson.status === 'completed' ? 'default' : 'outline'}>
                <Link href={`/lessons/${lesson.next.id}`}>Bài tiếp theo</Link>
              </Button>
            ) : null}
          </div>
        </>
      ) : pending ? (
        <>
          <p role="status" className="text-muted-foreground">
            Đang soạn bài học…
          </p>
          <Loading />
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-lg font-semibold">Chưa soạn được bài học.</p>
          <p className="text-muted-foreground text-sm">{describeError(job?.errorCode)}</p>
          <Button size="xl" onClick={retry}>
            Thử lại
          </Button>
        </div>
      )}
    </>
  );
}

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  // Keyed: "Bài tiếp theo" must not show the previous lesson's state while loading.
  return <LessonView key={id} id={id} />;
}
