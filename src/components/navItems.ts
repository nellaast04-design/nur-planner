import { HandsFolded, House, Mosque, Settings, Target, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', icon: House },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/ibadah', label: 'Ibadah', icon: Mosque },
  { to: '/doa', label: 'Doa', icon: HandsFolded },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
];
