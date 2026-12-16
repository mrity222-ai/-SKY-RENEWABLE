'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/sections/Navbar';
import { Footer } from '@/components/sections/Footer';
import { ScrollProgress } from '@/components/animations/ScrollProgress';
import { CustomCursor } from '@/components/ui/custom-cursor';
import { LoadingScreen } from '@/components/ui/loading-screen';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <LoadingScreen />
      <CustomCursor />
      <ScrollProgress />
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </>
  );
}
