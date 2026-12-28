import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { fetchLibraryItems, searchLibrary } from '@/lib/library';

interface SiteSearchProps { mobile?: boolean; }

const SiteSearch: React.FC<SiteSearchProps> = ({ mobile = false }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: items = [] } = useQuery({ queryKey: ['public-library'], queryFn: fetchLibraryItems });
  const results = useMemo(() => query.trim() ? searchLibrary(items, query).slice(0, 6) : [], [items, query]);

  const goToSearch = () => {
    const value = query.trim();
    setOpen(false);
    navigate(value ? '/library?search=' + encodeURIComponent(value) : '/library');
  };

  const closeResults = () => {
    setOpen(false);
    setQuery('');
  };

  const resultContent = (item: (typeof items)[number]) => (
    <>
      <span className="mt-0.5 rounded-lg bg-[#7375D8]/10 p-2 text-[#7375D8]">
        {item.type === 'Video' ? <span className="block h-4 w-4 rounded-full border-2 border-current" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-[#171B2A]">{item.title}</span>
        <span className="mt-0.5 block text-xs text-[#777D8A]">{item.type} · {item.subject}</span>
      </span>
    </>
  );

  return (
    <div className={'relative ' + (mobile ? 'w-full' : 'w-[180px] 2xl:w-[205px]')}>
      <form onSubmit={(event) => { event.preventDefault(); goToSearch(); }} role="search" className="flex h-10 items-center gap-2 rounded-full border border-[#E1E2E7] bg-[#FAFAFB] px-3 transition focus-within:border-[#7375D8] focus-within:bg-white">
        <Search className="h-4 w-4 shrink-0 text-[#777D8A]" aria-hidden="true" />
        <label htmlFor={mobile ? 'mobile-site-search' : 'desktop-site-search'} className="sr-only">Search EduWarn resources and videos</label>
        <input
          id={mobile ? 'mobile-site-search' : 'desktop-site-search'}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
          placeholder="Search..."
          autoComplete="off"
          className="min-w-0 w-full bg-transparent text-[13px] text-[#171B2A] outline-none placeholder:text-[#969AA3]"
        />
      </form>
      {open && query.trim() && (
        <>
          <button type="button" aria-label="Close search results" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-[min(88vw,360px)] overflow-hidden rounded-2xl border border-[#E6E7EC] bg-white p-2 shadow-[0_18px_45px_rgba(23,27,42,.14)]">
            {results.length ? results.map((item) => item.external ? (
              <a key={item.type + item.id} href={item.href} target="_blank" rel="noreferrer" onClick={closeResults} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#F5F4F0]">
                {resultContent(item)}
              </a>
            ) : (
              <Link key={item.type + item.id} to={item.href} onClick={closeResults} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#F5F4F0]">
                {resultContent(item)}
              </Link>
            )) : (
              <p className="px-3 py-4 text-sm text-[#777D8A]">No matching learning content found.</p>
            )}
            <button type="button" onClick={goToSearch} className="mt-1 flex w-full items-center border-t border-[#ECECF0] px-3 py-3 text-left text-xs font-semibold text-[#7375D8] hover:bg-[#F7F7FA]">
              View all results
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SiteSearch;
