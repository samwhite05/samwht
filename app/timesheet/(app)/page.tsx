import { WeekBoard } from '@/components/timesheet/week-board';

export default async function TimesheetPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week } = await searchParams;
  return <WeekBoard initialWeek={week} />;
}
