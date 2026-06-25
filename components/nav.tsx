'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { href: '#services', label: 'Services', num: '01' },
  { href: '#work', label: 'Work', num: '02' },
  { href: '#process', label: 'Process', num: '03' },
  { href: '#contact', label: 'Contact', num: '04' },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-500 ${
          scrolled || open ? 'bg-paper' : 'bg-transparent'
        }`}
      >
        <nav className="max-w-[1400px] mx-auto px-6 md:px-10 h-[72px] flex items-center justify-between">
          <a
            href="#"
            className="font-display font-medium text-[0.9375rem] tracking-tight"
          >
            Sam White
          </a>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="type-label flex items-center gap-3 cursor-pointer group"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className="hidden md:inline text-ink-muted group-hover:text-ink transition-colors">
              {open ? 'Close' : 'Menu'}
            </span>
            <span className="flex flex-col gap-[5px] w-6">
              <span
                className={`block h-px bg-ink transition-all duration-300 ${
                  open ? 'rotate-45 translate-y-[6px]' : ''
                }`}
              />
              <span
                className={`block h-px bg-ink transition-all duration-300 ${
                  open ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block h-px bg-ink transition-all duration-300 ${
                  open ? '-rotate-45 -translate-y-[6px]' : ''
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 bg-paper flex flex-col justify-center"
          >
            <nav className="max-w-[1400px] mx-auto px-6 md:px-10 w-full">
              <ul className="space-y-2 md:space-y-0">
                {links.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-6 py-4 md:py-6 border-b border-rule"
                    >
                      <span className="type-label text-ink-muted w-8">
                        {link.num}
                      </span>
                      <span className="type-nav-item leading-none group-hover:text-flame transition-colors duration-300">
                        {link.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="mt-16 flex flex-col md:flex-row md:items-center gap-6 md:gap-12"
              >
                <a href="mailto:hello@samwhite.dev" className="link-draw">
                  hello@samwhite.dev
                </a>
                <span className="type-label text-ink-muted">
                  Process · AI · Engineering
                </span>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
