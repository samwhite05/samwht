import { TimesheetShell } from '@/components/timesheet/shell';

export default function TimesheetAppLayout({ children }: { children: React.ReactNode }) {
  return <TimesheetShell>{children}</TimesheetShell>;
}
