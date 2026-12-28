import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import type { LibraryItem } from '@/lib/library';

const LibraryItemCard: React.FC<{ item: LibraryItem }> = ({ item }) => {
  const content = (
  <Link
    to={item.href}
    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-secondary/50"
  >
    {item.imageUrl ? (
      <div className="aspect-[16/9] overflow-hidden bg-subtle">
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    ) : (
      <div className="flex aspect-[16/9] items-center justify-center bg-subtle text-secondary">
        <BookOpen className="h-8 w-8" aria-hidden="true" />
      </div>
    )}
    <div className="flex flex-1 flex-col p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
        <span>{item.type}</span>
        {item.subject && <><span aria-hidden="true">·</span><span className="truncate">{item.subject}</span></>}
      </div>
      <h3 className="text-lg font-semibold leading-snug text-foreground group-hover:text-secondary">{item.title}</h3>
      {item.summary && <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{item.summary}</p>}
      <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-secondary">
        <span>Open resource</span>

      </div>
    </div>
  );

  return item.external ? (
    <a href={item.href} target="_blank" rel="noreferrer" className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-secondary/50">{content.props.children}</a>
  ) : (
    <Link to={item.href} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-secondary/50">{content.props.children}</Link>
  );
};

export default LibraryItemCard;
