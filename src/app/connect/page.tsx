import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  Globe,
  Instagram,
  Facebook,
  Phone,
  MapPin,
  ArrowUpRight,
  QrCode,
} from 'lucide-react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';

export const metadata: Metadata = {
  title: 'Connect With Us',
  description:
    'Connect with Sky Renewable on Website, Instagram, Facebook, and WhatsApp.',
};

const LINKS = [
  {
    name: 'Official Website',
    subtitle: 'skyrenewable.in — Solar Solutions & Subsidy Info',
    href: 'https://skyrenewable.in',
    icon: Globe,
    iconBg: 'bg-[#2563EB]',
    cardAccent: 'hover:border-[#2563EB]/40 hover:bg-[#EEF7FF]',
  },
  {
    name: 'Instagram',
    subtitle: '@skyrenewableofficial — Projects, Reels & Updates',
    href: 'https://www.instagram.com/skyrenewableofficial/',
    icon: Instagram,
    iconBg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    cardAccent: 'hover:border-[#DD2A7B]/40 hover:bg-[#FFF5F9]',
  },
  {
    name: 'Facebook',
    subtitle: 'Sky Renewable — Community & Solar News',
    href: 'https://www.facebook.com/skyrenewable/',
    icon: Facebook,
    iconBg: 'bg-[#1877F2]',
    cardAccent: 'hover:border-[#1877F2]/40 hover:bg-[#F0F7FF]',
  },
];

export default function ConnectPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F0F7FF] via-white to-[#F0F7FF] pt-28 pb-20 px-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* BRAND HEADER */}
        <ScrollReveal direction="up">
          <div className="bg-white border border-[#DCE7F5] rounded-3xl p-6 md:p-8 text-center shadow-sm space-y-4">
          <div className="relative h-16 w-52 mx-auto">
            <Image
              src="/ab/lo.png"
              alt="Sky Renewable Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-[#2563EB] bg-[#EEF7FF] px-3 py-1 rounded-full">
              A Complete Solar Solution
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[#14213D] pt-1">
              Connect With Sky Renewable
            </h1>
            <p className="text-sm text-[#475569]">
              Tap any link below to visit our Website, Instagram, Facebook, or chat on WhatsApp.
            </p>
          </div>
        </div>
        </ScrollReveal>

        {/* PRIMARY LINKS */}
        <div className="space-y-3.5">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center gap-4 bg-white border border-[#DCE7F5] rounded-2xl p-4 shadow-sm transition-all duration-200 active:scale-[0.99] ${item.cardAccent}`}
              >
                <div
                  className={`size-12 rounded-xl ${item.iconBg} text-white flex items-center justify-center shrink-0 shadow-sm`}
                >
                  <Icon className="size-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-[#14213D] leading-tight">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#64748B] truncate mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
                <ArrowUpRight className="size-5 text-[#64748B] group-hover:text-[#14213D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
              </a>
            );
          })}

          {/* WHATSAPP LINK */}
          <a
            href="https://wa.me/918871105807"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 bg-white border border-[#DCE7F5] rounded-2xl p-4 shadow-sm transition-all duration-200 active:scale-[0.99] hover:border-[#22C55E]/40 hover:bg-[#F0FDF4]"
          >
            <div className="size-12 rounded-xl bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg
                className="size-6 fill-current"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.353-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.87 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.411 0 .01 5.393 0 12.015a11.794 11.794 0 001.54 5.834l-1.64 5.986 6.126-1.606a11.776 11.776 0 005.998 1.647h.005c6.638 0 12.039-5.392 12.042-12.016a11.802 11.802 0 00-3.483-8.484" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-[#14213D] leading-tight">
                WhatsApp
              </p>
              <p className="text-xs text-[#64748B] truncate mt-0.5">
                +91 88711 05807 — Chat for Free Solar Quote
              </p>
            </div>
            <ArrowUpRight className="size-5 text-[#64748B] group-hover:text-[#14213D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a
            href="tel:+918871105807"
            className="flex items-center justify-center gap-2 bg-white border border-[#DCE7F5] rounded-2xl py-3 px-4 text-sm font-semibold text-[#14213D] hover:bg-[#EEF7FF] transition-colors shadow-sm"
          >
            <Phone className="size-4 text-[#2563EB]" />
            Call Now
          </a>
          <Link
            href="/qr"
            className="flex items-center justify-center gap-2 bg-[#14213D] text-white rounded-2xl py-3 px-4 text-sm font-semibold hover:bg-[#1E2F55] transition-colors shadow-sm"
          >
            <QrCode className="size-4" />
            Get QR Code
          </Link>
        </div>

        {/* ADDRESS FOOTER */}
        <div className="flex items-start gap-2.5 text-xs text-[#64748B] bg-white/80 border border-[#DCE7F5] rounded-2xl p-4">
          <MapPin className="size-4 text-[#2563EB] shrink-0 mt-0.5" />
          <span>
            Bazar Chowk Complex, Kachandur, Gunderdehi, Balod, Chhattisgarh 491223
          </span>
        </div>
      </div>
    </main>
  );
}
