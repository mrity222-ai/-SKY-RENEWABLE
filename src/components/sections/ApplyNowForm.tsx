'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Upload,
  User,
  Phone,
  Mail,
  MapPin,
  Zap,
  Camera,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export function ApplyNowForm() {
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    refId: string;
    email: string;
    emailSent: boolean;
  } | null>(null);

  // Step 1
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [monthlyBill, setMonthlyBill] = useState('');

  // Step 2
  const [aadhaarDoc, setAadhaarDoc] = useState<File | null>(null);
  const [panDoc, setPanDoc] = useState<File | null>(null);
  const [billDoc, setBillDoc] = useState<File | null>(null);
  const [bankDoc, setBankDoc] = useState<File | null>(null);
  const [photoDoc, setPhotoDoc] = useState<File | null>(null);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim() ||
      !monthlyBill.trim()
    ) {
      toast({
        variant: 'destructive',
        title: 'Required Fields Missing',
        description:
          'Please fill Name, Mobile Number, Email ID, Address, and Electricity Bill.',
      });
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aadhaarDoc || !panDoc || !billDoc || !bankDoc || !photoDoc) {
      toast({
        variant: 'destructive',
        title: 'Documents Required',
        description:
          'Please upload Aadhaar Card, PAN Card, Electricity Bill, Bank Passbook, and Site Photo.',
      });
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('fullName', fullName);
      fd.append('phone', phone);
      fd.append('email', email);
      fd.append('address', address);
      fd.append('monthlyBill', monthlyBill);
      fd.append('aadhaarDoc', aadhaarDoc);
      fd.append('panDoc', panDoc);
      fd.append('billDoc', billDoc);
      fd.append('bankDoc', bankDoc);
      fd.append('photoDoc', photoDoc);

      const res = await fetch('/api/subsidy', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      const refId = data.application?.refId || 'SKY-SUBSIDY';
      setSubmittedData({
        refId,
        email,
        emailSent: Boolean(data.emailSent),
      });
      toast({
        title: 'Application Submitted!',
        description: `Application Number: ${refId}`,
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (submittedData) {
    return (
      <Card className="rounded-[32px] border-[#DCE7F5] bg-white shadow-xl p-8 md:p-12 text-center space-y-6">
        <div className="size-16 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center mx-auto">
          <CheckCircle2 className="size-9" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Application Status: Pending
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-[#14213D]">
            Application Submitted Successfully!
          </h2>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            {submittedData.emailSent
              ? `Your Application Number & Status have been sent to ${submittedData.email}.`
              : `Your application has been saved for ${submittedData.email}. Keep your Application Number below for status tracking.`}
          </p>
        </div>
        <div className="bg-[#F0F7FF] border border-[#DCE7F5] rounded-2xl p-5 inline-block">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Application Number
          </p>
          <p className="text-2xl font-black text-[#2563EB] tracking-tight mt-0.5">
            {submittedData.refId}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild className="rounded-full px-8">
            <Link href="/">Back to Home</Link>
          </Button>
          <Button
            variant="outline"
            className="rounded-full px-8"
            onClick={() => {
              setSubmittedData(null);
              setStep(1);
              setFullName('');
              setPhone('');
              setEmail('');
              setAddress('');
              setMonthlyBill('');
              setAadhaarDoc(null);
              setPanDoc(null);
              setBillDoc(null);
              setBankDoc(null);
              setPhotoDoc(null);
            }}
          >
            Submit Another
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="rounded-[32px] border-[#DCE7F5] bg-white shadow-xl overflow-hidden">
      <CardContent className="p-6 md:p-10">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.form
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleNextStep}
              className="space-y-5"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                    <User className="size-3.5 text-[#2563EB]" /> Full Name *
                  </label>
                  <Input
                    required
                    placeholder=""
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                    <Phone className="size-3.5 text-[#2563EB]" /> Mobile Number *
                  </label>
                  <Input
                    required
                    type="tel"
                    placeholder=""
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                    <Mail className="size-3.5 text-[#2563EB]" /> Email ID *
                  </label>
                  <Input
                    required
                    type="email"
                    placeholder=""
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                    <Zap className="size-3.5 text-[#2563EB]" /> Monthly Electricity Bill (₹) *
                  </label>
                  <Input
                    required
                    type="number"
                    min={0}
                    placeholder=""
                    value={monthlyBill}
                    onChange={(e) => setMonthlyBill(e.target.value)}
                    className="h-12 rounded-xl border-[#DCE7F5]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[#2563EB]" /> Full Address *
                </label>
                <Textarea
                  required
                  placeholder=""
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="min-h-[90px] rounded-xl border-[#DCE7F5]"
                />
              </div>

              <div className="flex justify-center pt-2">
                <Button
                  type="submit"
                  className="rounded-full h-11 px-10 font-bold text-sm"
                >
                  Next <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <FileUploadRow
                label="Aadhaar Card *"
                file={aadhaarDoc}
                onChange={setAadhaarDoc}
              />
              <FileUploadRow
                label="PAN Card *"
                file={panDoc}
                onChange={setPanDoc}
              />
              <FileUploadRow
                label="Electricity Bill *"
                file={billDoc}
                onChange={setBillDoc}
              />
              <FileUploadRow
                label="Bank Passbook *"
                file={bankDoc}
                onChange={setBankDoc}
              />
              <FileUploadRow
                label="Site Photo *"
                file={photoDoc}
                onChange={setPhotoDoc}
                isPhoto
              />

              <div className="flex items-center justify-center gap-3 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="rounded-full h-11 px-6 font-bold text-sm"
                >
                  <ArrowLeft className="mr-2 size-4" /> Back
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-full h-11 px-10 font-bold text-sm"
                >
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function FileUploadRow({
  label,
  file,
  onChange,
  isPhoto = false,
}: {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  isPhoto?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-[#14213D] block">{label}</label>
      <label className="h-12 w-full rounded-xl border border-[#DCE7F5] hover:border-[#2563EB] bg-white px-4 flex items-center justify-between cursor-pointer transition-colors">
        <span className="text-sm text-[#14213D] truncate pr-3">
          {file ? file.name : ''}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] shrink-0">
          {file ? (
            <CheckCircle2 className="size-4 text-[#22C55E]" />
          ) : isPhoto ? (
            <Camera className="size-4" />
          ) : (
            <Upload className="size-4" />
          )}
          {file ? 'Uploaded' : 'Upload'}
        </span>
        <input
          type="file"
          accept={isPhoto ? 'image/*' : 'image/*,.pdf'}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
      </label>
    </div>
  );
}
