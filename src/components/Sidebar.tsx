import { NavLink } from 'react-router-dom';
import { BookOpen, CircleDot, Clock, Sunrise } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { Logo } from './Logo';
import { cn } from './ui';
import { TAGLINE } from '../data/constants';

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-line bg-card/70 px-5 py-6 backdrop-blur lg:flex">
      <Logo />
      <nav aria-label="Navigasi utama" className="mt-8 flex flex-col gap-1">
        {[
          NAV_ITEMS[0],
          { to: '/jadwal', label: 'Jadwal Sholat', icon: Clock },
          ...NAV_ITEMS.slice(1, 4),
          { to: '/dzikir', label: 'Dzikir Pagi & Petang', icon: Sunrise },
          { to: '/al-waqiah', label: "Al-Waqi'ah", icon: BookOpen },
          { to: '/tasbih', label: 'Tasbih', icon: CircleDot },
          NAV_ITEMS[4],
        ].map(
          ({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-[14.5px] font-semibold transition',
                  isActive ? 'bg-soft text-primary-ink' : 'text-muted hover:bg-soft-2 hover:text-ink',
                )
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ),
        )}
      </nav>
      <div className="mt-auto rounded-[20px] border border-line bg-soft p-4">
        <p className="arabic text-center text-[20px] leading-loose text-primary-ink">بِسْمِ اللّٰهِ</p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">{TAGLINE}</p>
      </div>
    </aside>
  );
}
