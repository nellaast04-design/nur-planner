import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}

/** Header halaman: label kecil uppercase + judul tebal, aksi di kanan. */
export function PageHeader({ eyebrow, title, action }: PageHeaderProps) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[11.5px] font-bold tracking-[0.12em] text-muted uppercase">{eyebrow}</p>
        )}
        <h1 className="truncate text-[24px] font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
      </div>
      {action}
    </header>
  );
}
