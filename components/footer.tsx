export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-rule-strong">
      <div
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 type-footer-watermark"
        aria-hidden
      >
        Sam White
      </div>

      <div className="relative max-w-[1400px] mx-auto px-6 md:px-10 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <p className="type-label text-ink-muted">
          © {year} Sam White
        </p>
        <p className="type-label text-ink-muted">
          Process optimisation · AI consulting · Engineering
        </p>
      </div>
    </footer>
  );
}
