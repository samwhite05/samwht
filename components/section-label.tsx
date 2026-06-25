export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-4 mb-10 md:mb-14">
      <span className="type-label text-ink-muted">{index}</span>
      <span className="rule-h flex-1" />
      <span className="type-label text-ink-muted">{label}</span>
    </div>
  );
}
