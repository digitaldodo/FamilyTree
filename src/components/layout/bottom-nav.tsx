'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GitMerge,
  History,
  ImageIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { name: 'Tree', href: '/tree', icon: GitMerge },
  { name: 'Members', href: '/members', icon: Users },
  { name: 'Timeline', href: '/dashboard/timeline', icon: History },
  { name: 'Greetings', href: '/greetings', icon: ImageIcon },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="archival-spine fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-nav-border)] pb-[env(safe-area-inset-bottom)] select-none md:hidden shadow-[0_-4px_14px_rgba(24,15,9,0.18)]"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around h-14 px-1.5">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex-1 h-full min-w-0 flex items-center justify-center py-1"
            >
              <div
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 w-full h-full rounded-md transition-colors px-1',
                  isActive
                    ? 'bg-[var(--color-nav-active)] text-[var(--color-nav-active-foreground)] shadow-xs'
                    : 'text-[var(--color-nav-muted)] hover:text-[var(--color-nav-foreground)]'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform',
                    isActive && 'stroke-[2.25]'
                  )}
                />
                <span
                  className={cn(
                    'text-[10px] tracking-tight leading-none truncate max-w-[64px]',
                    isActive ? 'font-semibold' : 'font-normal'
                  )}
                >
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
