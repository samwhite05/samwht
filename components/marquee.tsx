const items = [
  'Process optimisation',
  'AI consulting',
  'Full-stack engineering',
  'ReputIQ',
  'FleetPulse',
  'CapturedInLife',
  'Overheat',
  'TradeReady Media',
  'Next.js',
  'Production systems',
];

export function Marquee() {
  const doubled = [...items, ...items];

  return (
    <div className="border-y border-rule-strong overflow-hidden py-4 bg-ink text-paper">
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center shrink-0">
            <span className="type-label px-8 md:px-12 text-paper-dim">
              {item}
            </span>
            <span className="text-flame text-xs" aria-hidden>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
