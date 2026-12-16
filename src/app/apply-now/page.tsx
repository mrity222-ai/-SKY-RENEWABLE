import type { Metadata } from 'next';
import { ApplyNowForm } from '@/components/sections/ApplyNowForm';
import { ScrollReveal } from '@/components/animations/ScrollReveal';

export const metadata: Metadata = {
  title: 'Apply Now for Solar Subsidy',
  description:
    'Apply online for PM Surya Ghar rooftop solar subsidy with Sky Renewable. Submit your electricity bill, Aadhaar, and bank details in 2 easy steps.',
  alternates: {
    canonical: '/apply-now',
  },
};

export default function ApplyNowPage() {
  return (
    <main className="min-h-screen bg-[#F0F7FF] pt-32 pb-24 px-4">
      <div className="max-w-3xl mx-auto space-y-10">
        <ScrollReveal direction="up" className="text-center space-y-4">
          <span className="inline-block bg-[#048037] text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.22em]">
            PM Surya Ghar Subsidy
          </span>
          <h1 className="text-[30px] md:text-[44px] font-bold text-[#14213D] leading-tight tracking-tight font-headline">
            Apply Now for <span className="text-[#2563EB]">Solar Subsidy</span>
          </h1>
          <p className="text-sm md:text-base text-[#475569] max-w-xl mx-auto">
            Complete the 2-step application below. Our team verifies your documents and processes your government solar subsidy directly.
          </p>
        </ScrollReveal>

        <ApplyNowForm />
      </div>
    </main>
  );
}
