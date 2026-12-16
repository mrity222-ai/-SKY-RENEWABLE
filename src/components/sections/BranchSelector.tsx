'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, Phone, Clock, ShieldCheck, MessageSquare, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BranchItem } from '@/lib/store';

export function BranchSelector() {
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');

  useEffect(() => {
    fetch('/api/branches')
      .then((r) => r.json())
      .then((d) => {
        const list: BranchItem[] = d.branches || [];
        setBranches(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const activeBranch = branches.find((b) => b.id === selectedId) || branches[0];

  if (!activeBranch) return null;

  return (
    <div className="space-y-6">
      {/* BRANCH TABS */}
      <div className="flex flex-wrap gap-2">
        {branches.map((br) => {
          const active = br.id === activeBranch.id;
          return (
            <button
              key={br.id}
              type="button"
              onClick={() => setSelectedId(br.id)}
              className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-all ${
                active
                  ? 'bg-[#2563EB] text-white shadow-md'
                  : 'bg-white text-[#14213D] border border-[#DCE7F5] hover:bg-[#EEF7FF]'
              }`}
            >
              {br.label || br.name}
            </button>
          );
        })}
      </div>

      {/* ACTIVE BRANCH DETAILS */}
      <div className="bg-white border border-[#DCE7F5] rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#048037] bg-[#048037]/10 px-3 py-1 rounded-full">
            <ShieldCheck className="size-3.5" /> {activeBranch.warrantyInfo}
          </span>
          <h3 className="text-xl md:text-2xl font-bold text-[#14213D] pt-2">
            {activeBranch.name}
          </h3>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="size-4 text-[#2563EB] shrink-0 mt-1" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Address
              </p>
              <p className="text-[#14213D] font-medium">{activeBranch.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="size-4 text-[#2563EB] shrink-0 mt-1" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Mobile Number
              </p>
              <a
                href={`tel:${activeBranch.phone.replace(/\s+/g, '')}`}
                className="text-[#14213D] font-bold hover:text-[#2563EB]"
              >
                {activeBranch.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="size-4 text-[#2563EB] shrink-0 mt-1" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Working Hours
              </p>
              <p className="text-[#475569]">{activeBranch.timings}</p>
            </div>
          </div>

          {activeBranch.mapUrl && (
            <div className="flex items-center">
              <a
                href={activeBranch.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
              >
                Open in Google Maps <ExternalLink className="size-3.5" />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild className="rounded-full h-11 px-6">
            <a href={`tel:${activeBranch.phone.replace(/\s+/g, '')}`}>
              <Phone className="size-4 mr-2" /> Call Branch
            </a>
          </Button>
          <Button variant="outline" asChild className="rounded-full h-11 px-6">
            <a
              href={`https://wa.me/${activeBranch.whatsapp || '918871105807'}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageSquare className="size-4 mr-2" /> Chat on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
