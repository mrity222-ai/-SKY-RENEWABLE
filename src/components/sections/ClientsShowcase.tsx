'use client';

import React, { useEffect, useState } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { Card } from '@/components/ui/card';
import type { ClientItem } from '@/lib/store';

export function ClientsShowcase() {
  const [clients, setClients] = useState<ClientItem[]>([]);

  useEffect(() => {
    fetch('/api/clients')
      .then((r) => r.json())
      .then((d) => setClients(d.clients || []))
      .catch(() => {});
  }, []);

  if (clients.length === 0) return null;

  return (
    <section className="py-20 bg-white border-t border-[#DCE7F5]/60">
      <div className="container mx-auto px-4">
        <ScrollReveal className="text-center mb-14 space-y-3 max-w-2xl mx-auto">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.28em] text-[#2563EB] bg-[#EEF7FF] px-4 py-1.5 rounded-full">
            Our Happy Clients
          </span>
          <h2 className="text-[28px] md:text-[38px] font-bold text-[#14213D] font-headline">
            Trusted Solar Customers
          </h2>
          <p className="text-[#64748B] text-sm md:text-base">
            Homeowners, businesses, and industries powered by Sky Renewable.
          </p>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {clients.map((cli) => (
            <ScrollReveal key={cli.id} direction="up">
              <Card className="rounded-[28px] border-[#DCE7F5] bg-white p-6 shadow-sm hover:shadow-xl transition-all space-y-4 h-full flex flex-col">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cli.imageUrl}
                    alt={cli.name}
                    className="size-14 rounded-2xl object-cover border border-[#DCE7F5] shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#14213D]">{cli.name}</h3>
                    <p className="text-xs font-semibold text-[#2563EB]">{cli.systemSize}</p>
                    <p className="text-[11px] text-[#64748B]">{cli.location}</p>
                  </div>
                </div>
                {cli.review && (
                  <p className="text-sm text-[#475569] italic leading-relaxed">
                    &ldquo;{cli.review}&rdquo;
                  </p>
                )}
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
