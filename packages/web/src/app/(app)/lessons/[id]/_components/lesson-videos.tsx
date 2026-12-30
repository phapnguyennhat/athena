import { useState } from 'react';

import type { Lesson } from '@/api/learning';
import { Button } from '@/components/ui/button';

import { VideoThumbnail } from './video-thumbnail';

export function LessonVideos({ lesson }: { lesson: Lesson }) {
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
            <VideoThumbnail key={v.videoId} video={v} selected={i === picked} onSelect={() => setPicked(i)} />
          ))}
        </div>
      ) : null}
    </>
  );
}
