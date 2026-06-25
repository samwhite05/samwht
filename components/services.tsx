'use client';

import { motion } from 'framer-motion';
import { services } from '@/lib/data';
import { SectionLabel } from '@/components/section-label';

export function Services() {
  return (
    <section id="services" className="py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionLabel index="01" label="Capabilities" />

        <div className="grid lg:grid-cols-[0.4fr_1fr] gap-12 lg:gap-20 mb-16 md:mb-24">
          <h2 className="type-section">
            What I<br />actually do
          </h2>
          <p className="text-ink-soft text-lg md:text-xl leading-relaxed self-end max-w-xl">
            Not strategy decks. Not proof-of-concepts that never ship. I diagnose
            broken workflows and deliver production software — the kind your team
            uses every day.
          </p>
        </div>

        <div className="rule-h mb-0" />

        <div className="grid md:grid-cols-3">
          {services.map((service, i) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className={`py-10 md:py-14 md:px-8 ${
                i > 0 ? 'md:border-l border-rule-strong' : ''
              } ${i > 0 ? 'border-t md:border-t-0 border-rule-strong' : ''}`}
            >
              <span className="type-service-num block mb-6 md:mb-8">
                0{i + 1}
              </span>

              <h3 className="type-heading-sm mb-4">{service.title}</h3>

              <p className="text-ink-soft text-sm md:text-base leading-relaxed mb-8">
                {service.description}
              </p>

              <ul className="space-y-2">
                {service.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="type-label text-ink-muted flex items-center gap-3"
                  >
                    <span className="text-flame">—</span>
                    {outcome}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
