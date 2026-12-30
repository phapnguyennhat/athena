import Link from 'next/link';

import { getCategories } from '@/api/community';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLoad } from '@/hooks/use-load';

export function CourseSearch({
  text,
  onText,
  category,
  onCategory,
  tag,
}: {
  text: string;
  onText: (value: string) => void;
  category?: string;
  onCategory: (id?: string) => void;
  tag?: string;
}) {
  // A quiet extra: without it the page still works.
  const categories = useLoad(() => getCategories().catch(() => []));
  return (
    <>
      <Input type="search" value={text} onChange={(e) => onText(e.target.value)} placeholder="Tìm khoá học…" aria-label="Tìm khoá học" />
      {categories.data?.length ? (
        <div className="flex flex-wrap gap-2">
          {[{ id: undefined, name: 'Tất cả' }, ...categories.data].map((c) => (
            <Button
              key={c.id ?? 'all'}
              variant={category === c.id ? 'default' : 'outline'}
              aria-pressed={category === c.id}
              onClick={() => onCategory(c.id)}>
              {c.name}
            </Button>
          ))}
        </div>
      ) : null}
      {tag ? (
        <Button asChild>
          <Link href="/community" aria-label={`Bỏ lọc thẻ ${tag}`}>
            #{tag} ✕
          </Link>
        </Button>
      ) : null}
    </>
  );
}
