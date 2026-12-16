'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Lock,
  User,
  ArrowRight,
  ShieldAlert,
  Mail,
  KeyRound,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

type LoginMode = 'password' | 'otp' | 'forgot';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mode, setMode] = useState<LoginMode>('password');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // OTP & Forgot Password state
  const [identifier, setIdentifier] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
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

  const switchMode = (next: LoginMode) => {
    setMode(next);
    setErrorMsg('');
    setOtpSentTo('');
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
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
        title: 'Login Failed',
        description: err instanceof Error ? err.message : 'Invalid credentials',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (purpose: 'login' | 'reset') => {
    if (!identifier.trim()) {
      setErrorMsg('Please enter your Username or Email.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, purpose }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }
      setOtpSentTo(data.maskedEmail || 'your email');
      toast({
        title: 'OTP Sent!',
        description: `6-digit OTP sent to ${data.maskedEmail}`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send OTP';
      setErrorMsg(msg);
      toast({ variant: 'destructive', title: 'Error', description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, otp: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429 && data.remainingSeconds) {
          setLockSeconds(Number(data.remainingSeconds));
        }
        throw new Error(data.error || 'Invalid OTP');
      }
      toast({ title: 'Welcome to Sky Renewable Admin' });
      router.push('/admin');
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid OTP';
      setErrorMsg(msg);
      toast({ variant: 'destructive', title: 'OTP Failed', description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, otp: otpCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }
      toast({
        title: 'Password Reset Successful!',
        description: 'You can now sign in with your new password.',
      });
      switchMode('password');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Reset failed';
      setErrorMsg(msg);
      toast({ variant: 'destructive', title: 'Reset Failed', description: msg });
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
            <h1 className="text-2xl font-bold text-[#14213D]">
              {mode === 'forgot' ? 'Reset Password' : 'Admin Dashboard'}
            </h1>
            <p className="text-xs text-[#64748B]">
              {mode === 'forgot'
                ? 'Receive a 6-digit OTP on your registered email to set a new password.'
                : 'Sign in with your password or email OTP.'}
            </p>
          </div>

          {/* MODE SWITCHER (PASSWORD vs OTP) */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1.5 bg-[#F1F5F9] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => switchMode('password')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'password'
                    ? 'bg-white text-[#14213D] shadow-xs'
                    : 'text-[#64748B] hover:text-[#14213D]'
                }`}
              >
                Login with Password
              </button>
              <button
                type="button"
                onClick={() => switchMode('otp')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'otp'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#14213D]'
                }`}
              >
                Login with OTP
              </button>
            </div>
          )}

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

          {/* MODE 1: LOGIN WITH PASSWORD */}
          {mode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                  <User className="size-3.5 text-[#2563EB]" /> Username or Email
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
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                    <Lock className="size-3.5 text-[#2563EB]" /> Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    required
                    disabled={lockSeconds > 0}
                    type={showPass ? 'text' : 'password'}
                    placeholder=""
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5] pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || lockSeconds > 0}
                className="w-full rounded-full h-12 font-bold"
              >
                {lockSeconds > 0 ? (
                  `Locked (${formatRemaining(lockSeconds)})`
                ) : loading ? (
                  'Signing In...'
                ) : (
                  <>
                    Sign In <ArrowRight className="ml-2 size-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* MODE 2: LOGIN WITH OTP */}
          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtpLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                  <Mail className="size-3.5 text-[#2563EB]" /> Registered Email or Username
                </label>
                <div className="flex gap-2">
                  <Input
                    required
                    disabled={lockSeconds > 0}
                    placeholder=""
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5] flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading || lockSeconds > 0}
                    onClick={() => handleSendOtp('login')}
                    className="h-12 rounded-xl px-4 text-xs font-bold shrink-0"
                  >
                    {otpSentTo ? 'Resend' : 'Send OTP'}
                  </Button>
                </div>
              </div>

              {otpSentTo && (
                <>
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-medium">
                    OTP sent to <strong>{otpSentTo}</strong>
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                      <KeyRound className="size-3.5 text-[#2563EB]" /> Enter 6-Digit OTP
                    </label>
                    <Input
                      required
                      disabled={lockSeconds > 0}
                      placeholder=""
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="h-12 rounded-xl border-[#DCE7F5] tracking-widest font-bold text-center"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading || lockSeconds > 0}
                    className="w-full rounded-full h-12 font-bold"
                  >
                    {loading ? 'Verifying...' : 'Verify & Sign In'}
                  </Button>
                </>
              )}
            </form>
          )}

          {/* MODE 3: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                  <Mail className="size-3.5 text-[#2563EB]" /> Registered Email or Username
                </label>
                <div className="flex gap-2">
                  <Input
                    required
                    placeholder=""
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5] flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={() => handleSendOtp('reset')}
                    className="h-12 rounded-xl px-4 text-xs font-bold shrink-0"
                  >
                    {otpSentTo ? 'Resend' : 'Send OTP'}
                  </Button>
                </div>
              </div>

              {otpSentTo && (
                <>
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-medium">
                    Reset OTP sent to <strong>{otpSentTo}</strong>
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#14213D]">
                      Enter 6-Digit OTP
                    </label>
                    <Input
                      required
                      placeholder=""
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="h-12 rounded-xl border-[#DCE7F5] tracking-widest font-bold text-center"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#14213D]">
                      New Password (min 8 chars)
                    </label>
                    <div className="relative">
                      <Input
                        required
                        type={showPass ? 'text' : 'password'}
                        minLength={8}
                        placeholder=""
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-12 rounded-xl border-[#DCE7F5] pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#14213D]">
                      Confirm New Password
                    </label>
                    <Input
                      required
                      type={showPass ? 'text' : 'password'}
                      minLength={8}
                      placeholder=""
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 rounded-xl border-[#DCE7F5]"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full h-12 font-bold"
                  >
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </>
              )}

              <button
                type="button"
                onClick={() => switchMode('password')}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#14213D] pt-1"
              >
                <ArrowLeft className="size-3.5" /> Back to Login
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
