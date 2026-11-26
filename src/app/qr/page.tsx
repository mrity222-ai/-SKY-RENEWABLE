'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  Download,
  Printer,
  ExternalLink,
  Globe,
  Instagram,
  Facebook,
  Copy,
  Check,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ScrollReveal } from '@/components/animations/ScrollReveal';

const PRODUCTION_CONNECT_URL = 'https://skyrenewable.in/connect';

export default function QRCodePage() {
  const [targetUrl, setTargetUrl] = useState(PRODUCTION_CONNECT_URL);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl || PRODUCTION_CONNECT_URL, {
      width: 640,
      margin: 2,
      color: {
        dark: '#14213D',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'sky-renewable-connect-qr.png';
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const useLocalUrl = () => {
    if (typeof window !== 'undefined') {
      setTargetUrl(`${window.location.origin}/connect`);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0F7FF] pt-28 pb-20 px-4 print:bg-white print:pt-6 print:pb-6">
      <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-8 items-start">
        {/* LEFT: PRINTABLE QR POSTER CARD */}
        <ScrollReveal direction="up">
        <div className="bg-white border border-[#DCE7F5] rounded-3xl p-8 text-center shadow-md space-y-6 print:shadow-none print:border-2">
          <div className="relative h-14 w-48 mx-auto">
            <Image
              src="/ab/lo.png"
              alt="Sky Renewable Logo"
              fill
              className="object-contain"
              priority
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#14213D] tracking-tight">
              Scan to Connect With Us
            </h1>
            <p className="text-xs text-[#64748B]">
              Website • Instagram • Facebook • WhatsApp
            </p>
          </div>

          <div className="bg-[#F8FBFF] border border-[#DCE7F5] rounded-2xl p-4 inline-flex items-center justify-center">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="Sky Renewable QR Code"
                className="w-56 h-56 rounded-xl"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-xs text-[#64748B]">
                Generating QR...
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] bg-[#EEF7FF] px-3 py-1.5 rounded-full">
              <Globe className="size-3.5 text-[#2563EB]" /> Website
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] bg-[#FFF5F9] px-3 py-1.5 rounded-full">
              <Instagram className="size-3.5 text-[#DD2A7B]" /> Instagram
            </span>
          </div>
          <div className="flex items-center justify-center gap-3 -mt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] bg-[#F0F7FF] px-3 py-1.5 rounded-full">
              <Facebook className="size-3.5 text-[#1877F2]" /> Facebook
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D] bg-[#F0FDF4] px-3 py-1.5 rounded-full">
              <span className="size-2.5 rounded-full bg-[#22C55E]" /> WhatsApp
            </span>
          </div>

          <p className="text-[11px] font-medium text-[#64748B] break-all">
            {targetUrl}
          </p>
        </div>
        </ScrollReveal>

        {/* RIGHT: CONTROLS (HIDDEN WHEN PRINTING) */}
        <ScrollReveal direction="up" delay={0.1}>
        <div className="bg-white border border-[#DCE7F5] rounded-3xl p-6 md:p-8 shadow-sm space-y-6 print:hidden">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#2563EB]">
              QR Code Controls
            </span>
            <h2 className="text-xl font-bold text-[#14213D]">
              Download or Print QR
            </h2>
            <p className="text-sm text-[#475569]">
              Iss QR code ko scan karne par user aapke <strong>/connect</strong> page par jayega jahan Website, Instagram, Facebook aur WhatsApp ke links milenge.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="qr-url"
              className="block text-xs font-semibold text-[#14213D] uppercase tracking-wider"
            >
              QR Target URL
            </label>
            <div className="flex gap-2">
              <input
                id="qr-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="flex-1 rounded-xl border border-[#DCE7F5] px-3 py-2 text-sm text-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-2 rounded-xl border border-[#DCE7F5] text-[#14213D] hover:bg-[#EEF7FF] transition-colors"
                title="Copy URL"
              >
                {copied ? (
                  <Check className="size-4 text-[#22C55E]" />
                ) : (
                  <Copy className="size-4" />
                )}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTargetUrl(PRODUCTION_CONNECT_URL)}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Use Live URL (skyrenewable.in/connect)
              </button>
              <span className="text-xs text-[#CBD5E1]">•</span>
              <button
                type="button"
                onClick={useLocalUrl}
                className="text-xs font-semibold text-[#475569] hover:underline"
              >
                Use Local Test URL
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <motion.button
              type="button"
              onClick={handleDownload}
              disabled={!qrDataUrl}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
            >
              <Download className="size-4" />
              Download QR Code (PNG)
            </motion.button>

            <motion.button
              type="button"
              onClick={() => window.print()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 bg-[#14213D] hover:bg-[#1E2F55] text-white font-semibold py-3 px-4 rounded-xl transition-colors"
            >
              <Printer className="size-4" />
              Print QR Poster
            </motion.button>

            <Link
              href="/connect"
              className="w-full flex items-center justify-center gap-2 bg-white border border-[#DCE7F5] hover:bg-[#EEF7FF] text-[#14213D] font-semibold py-3 px-4 rounded-xl transition-colors"
            >
              <ExternalLink className="size-4 text-[#2563EB]" />
              Open /connect Landing Page
            </Link>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
