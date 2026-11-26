'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FloatingElement } from "@/components/animations/FloatingElement";
import { 
  Phone, 
  Mail, 
  MapPin, 
  ArrowUp,
  Facebook,
  Instagram
} from "lucide-react";

export function Footer() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!mounted) {
    return (
      <footer className="bg-[#F0F7FF] h-20" />
    );
  }

  return (
    <footer className="bg-[#F0F7FF] text-[#475569] pt-16 md:pt-24 pb-8 md:pb-12 relative overflow-hidden border-t border-[#DCE7F5]">
      {/* BACKGROUND IMAGE OVERLAY */}
      <div className="absolute inset-0 z-0 opacity-[0.05] pointer-events-none">
        <Image 
          src="https://images.unsplash.com/photo-1509391366360-fe5bb6583e22?q=80&w=2070&auto=format&fit=crop"
          alt="Solar Background"
          fill
          className="object-cover"
        />
      </div>

      <div className="container relative z-10 mx-auto px-4">
        {/* TOP FOOTER */}
        <div className="grid lg:grid-cols-2 gap-12 md:gap-24 mb-12 md:mb-24">
          {/* LEFT SIDE */}
          <div className="space-y-8 md:space-y-12">
            <div className="space-y-4 md:space-y-6">
              <Link href="/" className="inline-block relative h-16 md:h-20 w-64 md:w-80 mb-4">
                <Image 
                  src="/ab/lo.png" 
                  alt="Sky Renewable Logo" 
                  fill
                  className="object-contain object-left"
                />
              </Link>
              <div className="space-y-4">
                <span className="text-[#2563EB] font-bold text-[10px] md:text-[11px] uppercase tracking-[0.3em] md:tracking-[0.4em]">
                  CONTACT US
                </span>
                <h2 className="text-[28px] md:text-[34px] lg:text-[40px] font-bold leading-[1.1] tracking-tighter max-w-xl text-[#14213D]">
                  Powering the next <span className="text-[#2563EB]">Green Revolution.</span>
                </h2>
                <p className="text-[#64748B] text-[9px] md:text-[10px] font-bold tracking-widest uppercase">GST: 22BKRPC8874Q1Z9</p>
              </div>
            </div>
            
            <nav className="flex flex-wrap gap-x-6 md:gap-x-12 gap-y-4">
              <Link href="/" className="text-[13px] md:text-[14px] font-semibold text-[#14213D] hover:text-[#2563EB] transition-colors">Home</Link>
              <Link href="/about-us" className="text-[13px] md:text-[14px] font-semibold text-[#14213D] hover:text-[#2563EB] transition-colors">About Us</Link>
              <Link href="/services" className="text-[13px] md:text-[14px] font-semibold text-[#14213D] hover:text-[#2563EB] transition-colors">Services</Link>
              <Link href="/complete-electrical-solutions" className="text-[13px] md:text-[14px] font-semibold text-[#14213D] hover:text-[#2563EB] transition-colors">Electrical</Link>
              <Link href="/projects" className="text-[13px] md:text-[14px] font-semibold text-[#14213D] hover:text-[#2563EB] transition-colors">Projects</Link>
            </nav>
            
            <div className="flex gap-4">
              <Link 
                href="https://www.facebook.com/skyrenewable/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="size-10 md:size-12 bg-white border border-[#DCE7F5] rounded-full flex items-center justify-center hover:bg-[#EEF7FF] hover:border-[#2563EB]/20 transition-all duration-500 text-[#2563EB] shadow-sm"
              >
                <Facebook className="size-4" />
              </Link>
              <Link 
                href="https://www.instagram.com/skyrenewableofficial/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="size-10 md:size-12 bg-white border border-[#DCE7F5] rounded-full flex items-center justify-center hover:bg-[#EEF7FF] hover:border-[#2563EB]/20 transition-all duration-500 text-[#2563EB] shadow-sm"
              >
                <Instagram className="size-4" />
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="grid gap-8 md:gap-12 self-center lg:pl-20">
            <ContactInfoBlock 
              icon={<MapPin />} 
              label="HQ Location" 
              text="Bazar Chowk Complex , Kachandur, Gunderdehi, Balod C.G. 491223" 
            />
            <ContactInfoBlock 
              icon={<Phone />} 
              label="Project Assistance" 
              text="+91 88711 05807" 
              secondaryText="+91 70002 09519"
            />
            <ContactInfoBlock 
              icon={<Mail />} 
              label="Business Inquiries" 
              text="skyrenewable06@gmail.com" 
            />
          </div>
        </div>

        <div className="h-px bg-[#DCE7F5] w-full mb-12" />

        {/* BOTTOM FOOTER */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-[11px] md:text-[12px] font-medium text-[#64748B] text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <p>© 2025 SKY RENEWABLE. ALL RIGHTS RESERVED.</p>
            <span className="hidden md:block opacity-20">|</span>
            <p>A COMPLETE SOLAR SOLUTION</p>
            <span className="hidden md:block opacity-20">|</span>
            <p className="uppercase">Created by <a href="https://avedatechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-[#14213D] font-bold hover:text-[#2563EB] transition-colors">Aveda technologies</a></p>
          </div>

          <div className="flex gap-6 md:gap-10">
            <Link href="/terms-and-conditions" className="hover:text-[#14213D] transition-colors uppercase">Terms</Link>
            <Link href="/privacy-policy" className="hover:text-[#14213D] transition-colors uppercase">Privacy</Link>
          </div>

          <button 
            onClick={scrollToTop}
            className="flex items-center gap-3 hover:text-[#14213D] transition-all group font-bold tracking-widest uppercase text-[10px]"
          >
            Scroll to Top 
            <div className="size-8 md:size-10 rounded-full border border-[#DCE7F5] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white group-hover:border-[#2563EB] transition-all bg-white shadow-sm">
              <ArrowUp className="size-3 md:size-4" />
            </div>
          </button>
        </div>
      </div>

      {/* FLOATING ACTION BUTTONS */}
      <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[80] flex flex-col gap-4">
        {/* CALL BUTTON */}
        <FloatingElement distance={6} duration={3.2}>
          <motion.a 
            href="tel:8871105807" 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="bg-[#2563EB] text-white p-4 md:p-5 rounded-full shadow-2xl transition-shadow flex items-center justify-center group"
            aria-label="Call Now"
          >
            <Phone className="size-6 md:size-8" />
          </motion.a>
        </FloatingElement>

        {/* WHATSAPP BUTTON */}
        <FloatingElement distance={6} duration={3.2} delay={0.4}>
          <motion.a 
            href="https://wa.me/918871105807" 
            target="_blank" 
            rel="noopener noreferrer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="bg-[#22C55E] text-white p-4 md:p-5 rounded-full shadow-2xl transition-shadow flex items-center justify-center"
            aria-label="Chat on WhatsApp"
          >
            <svg className="size-6 md:size-8 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.353-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.87 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.411 0 .01 5.393 0 12.015a11.794 11.794 0 001.54 5.834l-1.64 5.986 6.126-1.606a11.776 11.776 0 005.998 1.647h.005c6.638 0 12.039-5.392 12.042-12.016a11.802 11.802 0 00-3.483-8.484" />
            </svg>
          </motion.a>
        </FloatingElement>
      </div>
    </footer>
  );
}

function ContactInfoBlock({ icon, label, text, secondaryText }: { icon: any, label: string, text: string, secondaryText?: string }) {
  return (
    <div className="flex gap-6 md:gap-8 items-start">
      <div className="size-12 md:size-14 rounded-xl md:rounded-2xl bg-white flex items-center justify-center shrink-0 border border-[#DCE7F5] shadow-sm">
        {React.cloneElement(icon as React.ReactElement, { className: "size-5 md:size-6 text-[#2563EB]" })}
      </div>
      <div className="space-y-1 md:space-y-2">
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] text-[#64748B]">{label}</p>
        <p className="text-base md:text-lg font-bold leading-tight text-[#14213D]">{text}</p>
        {secondaryText && <p className="text-base md:text-lg font-bold text-[#475569] leading-tight">{secondaryText}</p>}
      </div>
    </div>
  );
}
