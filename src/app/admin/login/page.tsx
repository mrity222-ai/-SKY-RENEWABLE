'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, User, ArrowRight, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const formatRemaining = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429 && data.remainingSeconds) {
          setLockSeconds(Number(data.remainingSeconds));
        }
        setErrorMsg(data.error || 'Login failed');
        throw new Error(data.error || 'Login failed');
      }
      toast({ title: 'Welcome to Sky Renewable Admin' });
      router.push('/admin');
      router.refresh();
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Login Blocked',
        description: err instanceof Error ? err.message : 'Invalid credentials',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-4 flex items-center justify-center">
      <Card className="w-full max-w-md rounded-[32px] border-[#DCE7F5] bg-white shadow-xl">
        <CardContent className="p-8 md:p-10 space-y-6">
          <div className="text-center space-y-3">
            <div className="relative h-14 w-48 mx-auto">
              <Image
                src="/ab/lo.png"
                alt="Sky Renewable"
                fill
                className="object-contain"
                priority
              />
            </div>
            <h1 className="text-2xl font-bold text-[#14213D]">Admin Dashboard</h1>
            <p className="text-xs text-[#64748B]">
              Sign in to manage inquiries, subsidy applications, installations, clients, blogs, and branches.
            </p>
          </div>

          {(lockSeconds > 0 || errorMsg) && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 flex items-start gap-2.5 text-xs text-rose-700">
              <ShieldAlert className="size-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{errorMsg}</p>
                {lockSeconds > 0 && (
                  <p className="mt-1 font-bold">
                    Try again in: {formatRemaining(lockSeconds)}
                  </p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                <User className="size-3.5 text-[#2563EB]" /> Username
              </label>
              <Input
                required
                disabled={lockSeconds > 0}
                placeholder=""
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-12 rounded-xl border-[#DCE7F5]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                <Lock className="size-3.5 text-[#2563EB]" /> Password
              </label>
              <Input
                required
                disabled={lockSeconds > 0}
                type="password"
                placeholder=""
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl border-[#DCE7F5]"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || lockSeconds > 0}
              className="w-full rounded-full h-12 font-bold"
            >
              {lockSeconds > 0
                ? `Locked (${formatRemaining(lockSeconds)})`
                : loading
                  ? 'Signing In...'
                  : (
                    <>
                      Sign In <ArrowRight className="ml-2 size-4" />
                    </>
                  )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
