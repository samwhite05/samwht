import type { Metadata } from 'next';
import { TimesheetProvider } from '@/components/timesheet/provider';
import './timesheet.css';

export const metadata: Metadata = {
  title: 'Timesheet',
  robots: { index: false, follow: false },
};

export default function TimesheetLayout({ children }: { children: React.ReactNode }) {
  return (
    <TimesheetProvider>
      <div className="ts-app">{children}</div>
    </TimesheetProvider>
  );
}
