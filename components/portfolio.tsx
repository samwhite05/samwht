'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolio } from '@/lib/data';
import { SectionLabel } from '@/components/section-label';

export function Portfolio() {
  const [active, setActive] = useState<string | null>(portfolio[0]?.id ?? null);

  return (
    <section id="work" className="section-invert py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionLabel index="02" label="Selected work" />

        <div className="grid lg:grid-cols-[0.35fr_1fr] gap-12 lg:gap-20 mb-12 md:mb-16">
          <h2 className="type-section text-paper">
            Shipped products
          </h2>
          <p className="text-paper-dim text-lg leading-relaxed self-end max-w-lg">
            Each project started with an operational problem — manual reviews,
            clunky field service software, photo chaos, tournament logistics, or
            trades without websites.
          </p>
        </div>

        <div className="rule-h mb-0" />

        <div role="list">
          {portfolio.map((project, i) => {
            const isOpen = active === project.id;
            const num = String(i + 1).padStart(2, '0');

            return (
              <div key={project.id} role="listitem">
                <button
                  type="button"
                  onClick={() => setActive(isOpen ? null : project.id)}
                  className="w-full text-left group cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 md:gap-8 py-6 md:py-8 border-b border-invert hover-invert-row transition-colors">
                    <span className="type-label text-paper-dim w-8 shrink-0">
                      {num}
                    </span>

                    <div
                      className="w-1 h-12 md:h-16 shrink-0 transition-all duration-500"
                      style={{
                        backgroundColor: isOpen ? project.accent : 'transparent',
                      }}
                    />

                    <div className="flex-1 min-w-0">
                      <h3
                        className={`transition-all duration-300 ${
                          isOpen
                            ? 'type-project-open text-paper'
                            : 'type-project-closed text-paper-dim group-hover:text-paper'
                        }`}
                      >
                        {project.name}
                      </h3>
                    </div>

                    <span className="type-label text-paper-dim hidden md:block shrink-0">
                      {project.category}
                    </span>

                    <span
                      className={`font-mono text-2xl text-paper-dim transition-transform duration-400 shrink-0 ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                      aria-hidden
                    >
                      +
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid lg:grid-cols-[1fr_1.35fr] gap-8 lg:gap-12 py-8 md:py-12 pl-12 md:pl-20 border-b border-invert">
                        <div>
                          <p className="type-label text-paper-dim mb-3 md:hidden">
                            {project.category}
                          </p>
                          <p className="text-paper-dim text-base md:text-lg leading-relaxed mb-6">
                            {project.tagline}
                          </p>
                          <p className="text-paper text-sm md:text-base leading-relaxed mb-8">
                            {project.description}
                          </p>
                          <ul className="space-y-4 mb-8">
                            {project.highlights.map((h) => (
                              <li
                                key={h}
                                className="flex gap-4 text-sm md:text-base text-paper-dim"
                              >
                                <span
                                  className="w-8 h-px mt-3 shrink-0"
                                  style={{ backgroundColor: project.accent }}
                                />
                                {h}
                              </li>
                            ))}
                          </ul>
                          <p className="type-label text-paper-dim leading-loose mb-8">
                            {project.tags.join(' · ')}
                          </p>
                          {project.url && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-draw text-paper"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Visit live
                              <span aria-hidden>↗</span>
                            </a>
                          )}
                        </div>

                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-night ring-1 ring-invert-border">
                          <Image
                            src={project.image}
                            alt={`${project.name} product screenshot`}
                            fill
                            className="object-cover object-top"
                            sizes="(max-width: 1024px) 100vw, 55vw"
                            priority={i === 0}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
