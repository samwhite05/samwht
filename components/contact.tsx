'use client';

import { motion } from 'framer-motion';
import { SectionLabel } from '@/components/section-label';

export function Contact() {
  return (
    <section id="contact" className="section-invert py-24 md:py-40">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionLabel index="04" label="Contact" />

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-end">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="type-section text-paper mb-8">
              Let&apos;s talk about your operations.
            </h2>
            <p className="text-paper-dim text-lg leading-relaxed max-w-md">
              Whether you need a workflow audit, advice on where AI fits, or
              someone to build the entire thing — drop me a line.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex flex-col gap-8"
          >
            <a
              href="mailto:hello@samwhite.dev"
              className="group block border-b border-invert pb-6"
            >
              <span className="type-label text-paper-dim block mb-3">
                Email
              </span>
              <span className="type-email text-paper group-hover:text-flame transition-colors duration-300">
                hello@samwhite.dev
              </span>
            </a>

            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group block border-b border-invert pb-6"
            >
              <span className="type-label text-paper-dim block mb-3">
                LinkedIn
              </span>
              <span className="type-heading-sm text-paper group-hover:text-flame transition-colors duration-300 flex items-center gap-3">
                Connect
                <span className="text-lg group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300">
                  ↗
                </span>
              </span>
            </a>

            <p className="type-label text-paper-dim">
              Usually responds within 24 hours
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
