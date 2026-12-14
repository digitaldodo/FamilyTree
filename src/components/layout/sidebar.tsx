'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GitMerge,
  ChevronLeft,
  ChevronRight,
  History,
  ImageIcon,
} from 'lucide-react';
import { useAppStore } from '@/store/use-app-store';
import { cn } from '@/lib/utils';
import { TreeSelector } from '../features/tree/tree-selector';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { name: 'Family Tree', href: '/tree', icon: GitMerge },
  { name: 'Members', href: '/members', icon: Users },
  { name: 'Timeline', href: '/dashboard/timeline', icon: History },
  { name: 'Greetings', href: '/greetings', icon: ImageIcon },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useAppStore();

  const openCreateTreeModal = () => {
    window.dispatchEvent(new Event('open-create-tree-modal'));
  };

  return (
    <aside
      className={cn(
        'archival-spine h-screen border-r flex flex-col relative shrink-0 z-20 transition-all duration-200 ease-in-out select-none shadow-[2px_0_14px_rgba(24,15,9,0.16)]',
        sidebarOpen ? 'w-56' : 'w-16'
      )}
    >
      {/* Top Header: Family Identity & Switcher */}
      <div className="h-14 px-3 flex items-center border-b border-[var(--color-nav-border)] shrink-0">
        <div className="w-full">
          <TreeSelector
            onCreateTree={openCreateTreeModal}
            collapsed={!sidebarOpen}
            variant="spine"
          />
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 py-3.5 px-2 flex flex-col gap-1 overflow-y-auto">
        <div className="px-2 pb-1.5">
          {sidebarOpen && (
            <p className="text-[10px] font-medium tracking-[0.16em] text-[var(--color-nav-muted)]/75 uppercase">
              Archive
            </p>
          )}
        </div>

        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              title={!sidebarOpen ? item.name : undefined}
            >
              <div
                className={cn(
                  'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-all cursor-pointer group',
                  !sidebarOpen && 'justify-center px-0',
                  isActive
                    ? 'bg-[var(--color-nav-active)] text-[var(--color-nav-active-foreground)] font-medium shadow-sm'
                    : 'text-[var(--color-nav-muted)] hover:text-[var(--color-nav-foreground)] hover:bg-[var(--color-nav-surface)]'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    isActive
                      ? 'text-[var(--color-nav-active-foreground)]'
                      : 'text-[var(--color-nav-muted)] group-hover:text-[var(--color-nav-foreground)]'
                  )}
                />
                {sidebarOpen && (
                  <span className="truncate tracking-tight">{item.name}</span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer: Collapse Toggle */}
      <div className="p-2 border-t border-[var(--color-nav-border)] mt-auto shrink-0 flex items-center justify-between">
        <button
          onClick={toggleSidebar}
          className={cn(
            'flex items-center justify-center h-8 rounded-md text-[var(--color-nav-muted)] hover:text-[var(--color-nav-foreground)] hover:bg-[var(--color-nav-surface)] transition-colors cursor-pointer text-xs',
            sidebarOpen ? 'w-full gap-2 px-2' : 'w-full'
          )}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? (
            <>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate font-normal">Collapse spine</span>
            </>
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </aside>
  );
}
