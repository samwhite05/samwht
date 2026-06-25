'use client';

import { motion } from 'framer-motion';
import { processSteps } from '@/lib/data';
import { SectionLabel } from '@/components/section-label';

export function Process() {
  return (
    <section id="process" className="py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionLabel index="03" label="Approach" />

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="type-section mb-6">
              Diagnosis first.
            </h2>
            <p className="text-ink-soft text-lg leading-relaxed max-w-md">
              I won&apos;t pitch you AI for the sake of it. Every engagement starts
              by understanding how work actually flows through your business.
            </p>
          </div>

          <div>
            {processSteps.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="grid grid-cols-[4rem_1fr] gap-6 py-8 border-b border-rule-strong"
              >
                <span className="font-display font-medium text-2xl text-paper-dim tabular-nums">
                  {item.step}
                </span>
                <div>
                  <h3 className="type-heading-sm mb-2">{item.title}</h3>
                  <p className="text-ink-soft text-sm md:text-base leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
