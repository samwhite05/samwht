'use client';

import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative min-h-[100svh] flex flex-col justify-end pt-[72px] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 w-full flex-1 flex flex-col justify-end pb-12 md:pb-16">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-20 items-end">
          <div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="type-label text-ink-muted mb-6 md:mb-8"
            >
              Independent consultant — UK
            </motion.p>

            <h1 className="type-hero max-w-2xl">
              <motion.span
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="block reveal-wrap"
              >
                Business process
              </motion.span>
              <motion.span
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="block reveal-wrap text-flame font-medium"
              >
                × AI engineering
              </motion.span>
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="lg:max-w-sm lg:pb-2"
          >
            <p className="text-ink-soft text-base md:text-[1.0625rem] leading-relaxed mb-8">
              I find where your operations bleed time and money — then design and
              build the systems, automations, and AI products to fix it.
            </p>
            <a href="#contact" className="link-draw">
              Start a project
              <span aria-hidden>→</span>
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="rule-h mt-10 md:mt-14 origin-left"
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-5"
        >
          <p className="type-label text-ink-muted">
            5 products shipped to production
          </p>
          <a href="#work" className="link-draw text-ink-muted hover:text-ink">
            View selected work
            <span aria-hidden>↓</span>
          </a>
        </motion.div>
      </div>

      <div
        className="absolute top-1/3 right-0 w-[40vw] h-[40vw] max-w-[480px] max-h-[480px] -translate-y-1/2 translate-x-1/4 pointer-events-none opacity-[0.06] hero-glow"
        aria-hidden
      />
    </section>
  );
}
