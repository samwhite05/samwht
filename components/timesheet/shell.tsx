'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Clock, FileText, FolderKanban, Settings } from 'lucide-react';
import { logout } from '@/lib/timesheet/actions';
import { MoneyToggle } from './money-toggle';

const groups = [
  {
    label: 'Time',
    links: [
      { href: '/timesheet', label: 'Week', icon: CalendarDays },
      { href: '/timesheet/projects', label: 'Projects', icon: FolderKanban },
    ],
  },
  {
    label: 'Billing',
    links: [{ href: '/timesheet/invoices', label: 'Invoices', icon: FileText }],
  },
  {
    label: 'Account',
    links: [{ href: '/timesheet/settings', label: 'Settings', icon: Settings }],
  },
];

function isActive(pathname: string, href: string) {
  return href === '/timesheet' ? pathname === '/timesheet' : pathname.startsWith(href);
}

export function TimesheetShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="ts-shell">
      <aside className="ts-sidebar">
        <Link href="/timesheet" className="ts-brand">
          <span className="ts-brand-mark" aria-hidden>
            <Clock size={14} strokeWidth={2.4} />
          </span>
          Timesheet
        </Link>
        <nav>
          {groups.map((group) => (
            <div key={group.label} className="ts-nav-group">
              <p className="ts-nav-label">{group.label}</p>
              {group.links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`ts-nav-link${isActive(pathname, link.href) ? ' is-active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="ts-sidebar-foot">
          <MoneyToggle />
          <form action={logout}>
            <button type="submit" className="ts-btn" style={{ width: '100%' }}>
              Lock
            </button>
          </form>
        </div>
      </aside>
      <div>
        <nav className="ts-mobile-nav">
          {groups.flatMap((group) => group.links).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`ts-btn${isActive(pathname, link.href) ? ' ts-btn-primary' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ts-main">{children}</div>
      </div>
    </div>
  );
}
