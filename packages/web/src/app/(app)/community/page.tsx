'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { Loading, PageTitle, Retry, SectionTitle } from '@/components/common';
import { CourseGrid } from '@/components/community';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getCategories, getRecommendations, listCommunityPaths } from '@/lib/community-api';
import { useLoad } from '@/lib/use-load';

function Community() {
  const tag = useSearchParams().get('tag') ?? undefined;
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<string>();

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  const results = useLoad(() => listCommunityPaths({ q, category, tag }), JSON.stringify([q, category, tag]));
  // Quiet extras: without them the page still works.
  const categories = useLoad(() => getCategories().catch(() => []));
  const suggestions = useLoad(() => getRecommendations().catch(() => []));
  const filtered = Boolean(q || category || tag);

  return (
    <>
      <PageTitle>Cộng đồng</PageTitle>
      <Input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tìm khoá học…"
        aria-label="Tìm khoá học"
      />
      {categories.data?.length ? (
        <div className="flex flex-wrap gap-2">
          {[{ id: undefined, name: 'Tất cả' }, ...categories.data].map((c) => (
            <Button
              key={c.id ?? 'all'}
              variant={category === c.id ? 'default' : 'outline'}
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}>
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
      {!filtered && suggestions.data?.length ? (
        <section className="space-y-3">
          <SectionTitle>Gợi ý cho bạn</SectionTitle>
          <CourseGrid courses={suggestions.data} />
        </section>
      ) : null}
      <section className="space-y-3">
        <SectionTitle>Khoá học</SectionTitle>
        {results.error ? (
          <Retry onClick={results.reload} />
        ) : !results.data ? (
          <Loading />
        ) : results.data.length ? (
          <CourseGrid courses={results.data} />
        ) : (
          <p className="text-muted-foreground">Chưa có khoá học phù hợp.</p>
        )}
      </section>
    </>
  );
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Community />
    </Suspense>
  );
}
