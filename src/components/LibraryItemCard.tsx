import React from 'react';
import { FileText, Download } from 'lucide-react';
import type { LibraryItem } from '@/lib/library';

const LibraryItemCard: React.FC<{ item: LibraryItem }> = ({ item }) => {
  const content = (
    <>
      {item.imageUrl ? (
        <div className="aspect-[16/9] overflow-hidden bg-subtle">
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] items-center justify-center bg-subtle text-secondary">
          <FileText className="h-8 w-8" aria-hidden="true" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
          <span>{item.type}</span>
          {item.subject && <><span aria-hidden="true">·</span><span className="ew-reveal-tooltip truncate" data-reveal={item.subject} title={item.subject}>{item.subject}</span></>}{item.gradeLevel && <><span aria-hidden="true">·</span><span>{item.gradeLevel}</span></>}
        </div>
        <h3 className="ew-reveal-tooltip text-lg font-semibold leading-snug text-foreground group-hover:text-secondary" data-reveal={item.title} title={item.title}>{item.title}</h3>
        {item.summary && <p className="ew-reveal-tooltip mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground" data-reveal={item.summary} title={item.summary}>{item.summary}</p>}
        <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-secondary">
          <span>Download resource</span><Download className="h-4 w-4" aria-hidden="true"/>
        </div>
      </div>
    </>
  );

  const className = "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-secondary/50";

  return <a href={item.href} target="_blank" rel="noreferrer" download className={className} aria-label={"Download " + item.title}>{content}</a>;
};

export default LibraryItemCard;
