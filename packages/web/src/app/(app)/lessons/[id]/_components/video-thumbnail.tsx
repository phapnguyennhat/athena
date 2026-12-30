import type { Lesson } from '@/api/learning';

export function VideoThumbnail({ video, selected, onSelect }: { video: Lesson['videos'][number]; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`bg-card w-56 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 text-left ${selected ? 'border-tint' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, already small. */}
      <img src={`https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`} alt="" className="aspect-video w-full object-cover" />
      <span className="block p-2.5">
        <span className="line-clamp-2 text-sm font-semibold">{video.title}</span>
        {video.channel ? <span className="text-muted-foreground block truncate text-xs">{video.channel}</span> : null}
      </span>
    </button>
  );
}
