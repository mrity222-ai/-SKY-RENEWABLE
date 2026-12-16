'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  MessageSquare,
  FileCheck2,
  Zap,
  Users,
  BookOpen,
  Building2,
  LogOut,
  Trash2,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List as ListIcon,
  Bell,
  Calendar,
  X,
  Menu,
  ChevronRight,
  Check,
  QrCode,
  FileText,
  Eye,
  EyeOff,
  Download,
  AlertTriangle,
  KeyRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type {
  BlogPost,
  BranchItem,
  ClientItem,
  ContactQuery,
  InstallationItem,
  SubsidyApplication,
} from '@/lib/store';

type TabKey =
  | 'overview'
  | 'subsidy'
  | 'contact'
  | 'installations'
  | 'clients'
  | 'blogs'
  | 'branches';

type ViewMode = 'card' | 'list';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Verified: 'bg-blue-50 text-blue-700 border-blue-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('subsidy');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter state
  const [globalSearch, setGlobalSearch] = useState('');
  const [statusTab, setStatusTab] = useState<string>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'status' | 'type'>('status');
  const [draftStatuses, setDraftStatuses] = useState<string[]>([]);
  const [appliedStatuses, setAppliedStatuses] = useState<string[]>([]);

  // Modal state for Create actions
  const [createModal, setCreateModal] = useState<
    null | 'installations' | 'clients' | 'blogs' | 'branches'
  >(null);

  // Selected Subsidy Application Detail Modal & In-Page Document Viewer
  const [selectedSubsidy, setSelectedSubsidy] =
    useState<SubsidyApplication | null>(null);
  const [docPreview, setDocPreview] = useState<{
    label: string;
    url: string;
  } | null>(null);

  // Delete Confirmation Warning Dialog
  const [pendingDelete, setPendingDelete] = useState<{
    endpoint: string;
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Account Settings (Username, Email & Password) Modal with OTP
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passForm, setPassForm] = useState({
    newUsername: '',
    newEmail: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    otp: '',
  });
  const [profileOtpSentTo, setProfileOtpSentTo] = useState('');
  const [profileStep, setProfileStep] = useState<'edit' | 'confirm' | 'otp'>('edit');
  const [showProfilePass, setShowProfilePass] = useState(false);
  const [sendingProfileOtp, setSendingProfileOtp] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  // Data
  const [contactQueries, setContactQueries] = useState<ContactQuery[]>([]);
  const [subsidyApps, setSubsidyApps] = useState<SubsidyApplication[]>([]);
  const [installations, setInstallations] = useState<InstallationItem[]>([]);
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [branches, setBranches] = useState<BranchItem[]>([]);

  // Forms state
  const [instForm, setInstForm] = useState({
    title: '',
    location: '',
    capacityKw: '',
  });
  const [instFile, setInstFile] = useState<File | null>(null);

  const [clientForm, setClientForm] = useState({
    name: '',
    location: '',
    systemSize: '',
    review: '',
  });
  const [clientFile, setClientFile] = useState<File | null>(null);

  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Solar Guide',
    author: 'Sky Renewable Editorial',
    excerpt: '',
    content: '',
    metaTitle: '',
    metaDescription: '',
  });
  const [blogFile, setBlogFile] = useState<File | null>(null);

  const [branchForm, setBranchForm] = useState({
    name: '',
    label: '',
    address: '',
    phone: '',
    whatsapp: '',
    email: 'skyrenewable06@gmail.com',
    timings: 'Mon - Sat: 9:00 AM - 7:00 PM',
    warrantyInfo: 'Warranty & Solar Service Desk',
    mapUrl: '',
  });

  const loadAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [cRes, sRes, iRes, clRes, bRes, brRes] = await Promise.all([
        fetch('/api/contact'),
        fetch('/api/subsidy'),
        fetch('/api/installations'),
        fetch('/api/clients'),
        fetch('/api/blogs?all=1'),
        fetch('/api/branches'),
      ]);

      if (cRes.status === 401 || sRes.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const [cData, sData, iData, clData, bData, brData] = await Promise.all([
        cRes.json(),
        sRes.json(),
        iRes.json(),
        clRes.json(),
        bRes.json(),
        brRes.json(),
      ]);

      setContactQueries(cData.queries || []);
      setSubsidyApps(sData.applications || []);
      setInstallations(iData.installations || []);
      setClients(clData.clients || []);
      setBlogs(bData.blogs || []);
      setBranches(brData.branches || []);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Failed to load dashboard data',
      });
    } finally {
      setRefreshing(false);
    }
  }, [router, toast]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') as TabKey | null;
      const savedTab = sessionStorage.getItem('sky_admin_tab') as TabKey | null;
      const validTabs: TabKey[] = [
        'overview',
        'subsidy',
        'contact',
        'installations',
        'clients',
        'blogs',
        'branches',
      ];
      const targetTab =
        urlTab && validTabs.includes(urlTab)
          ? urlTab
          : savedTab && validTabs.includes(savedTab)
            ? savedTab
            : null;
      if (targetTab) {
        setActiveTab(targetTab);
      }
    }
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) {
          router.replace('/admin/login');
        } else {
          setPassForm((prev) => ({
            ...prev,
            newUsername: d.username || '',
            newEmail: d.email || '',
          }));
          setCheckingAuth(false);
          loadAllData();
        }
      })
      .catch(() => router.replace('/admin/login'));
  }, [router, loadAllData]);

  // Reset sub-filters when switching main tab and persist tab across refresh
  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('sky_admin_tab', tab);
      window.history.replaceState(null, '', `/admin?tab=${tab}`);
    }
    setStatusTab('All');
    setAppliedStatuses([]);
    setDraftStatuses([]);
    setFilterOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const updateContactStatus = async (id: string, status: string) => {
    await fetch('/api/contact', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    loadAllData();
  };

  const updateSubsidyStatus = async (id: string, status: string) => {
    const res = await fetch('/api/subsidy', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok && selectedSubsidy?.id === id) {
      setSelectedSubsidy({
        ...selectedSubsidy,
        status: status as SubsidyApplication['status'],
      });
    }
    loadAllData();
  };

  const deleteItem = (endpoint: string, id: string, label: string) => {
    setPendingDelete({ endpoint, id, label });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `${pendingDelete.endpoint}?id=${encodeURIComponent(pendingDelete.id)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        if (selectedSubsidy?.id === pendingDelete.id) {
          setSelectedSubsidy(null);
        }
        toast({ title: `${pendingDelete.label} deleted` });
        setPendingDelete(null);
        loadAllData();
      } else {
        toast({ variant: 'destructive', title: 'Delete failed' });
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleRequestProfileOtp = async () => {
    if (!passForm.currentPassword) {
      toast({
        variant: 'destructive',
        title: 'Current Password Required',
        description: 'Please enter your current password first.',
      });
      return;
    }
    if (passForm.newPassword && passForm.newPassword !== passForm.confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'New passwords do not match',
      });
      return;
    }
    setSendingProfileOtp(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purpose: 'profile_update' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }
      setProfileOtpSentTo(data.maskedEmail || 'your email');
      setProfileStep('otp');
      toast({
        title: 'OTP Sent!',
        description: `Enter the 6-digit OTP sent to ${data.maskedEmail} to apply changes.`,
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'OTP Failed',
        description: err instanceof Error ? err.message : 'Could not send OTP',
      });
    } finally {
      setSendingProfileOtp(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileStep === 'edit') {
      if (!passForm.currentPassword) {
        toast({
          variant: 'destructive',
          title: 'Current Password Required',
          description: 'Please enter your current password first.',
        });
        return;
      }
      if (passForm.newPassword && passForm.newPassword !== passForm.confirmPassword) {
        toast({
          variant: 'destructive',
          title: 'New passwords do not match',
        });
        return;
      }
      setProfileStep('confirm');
      return;
    }
    if (profileStep === 'confirm') {
      await handleRequestProfileOtp();
      return;
    }
    if (passForm.newPassword && passForm.newPassword !== passForm.confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'New passwords do not match',
      });
      return;
    }
    setChangingPass(true);
    try {
      const res = await fetch('/api/auth/update-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passForm.currentPassword,
          newUsername: passForm.newUsername,
          newEmail: passForm.newEmail,
          newPassword: passForm.newPassword || undefined,
          otp: passForm.otp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update account');
      }
      toast({ title: 'Admin profile & credentials updated in MySQL!' });
      setPassForm((prev) => ({
        ...prev,
        newUsername: data.username || prev.newUsername,
        newEmail: data.email || prev.newEmail,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        otp: '',
      }));
      setProfileOtpSentTo('');
      setProfileStep('edit');
      setPasswordModalOpen(false);
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : 'Error updating account',
      });
    } finally {
      setChangingPass(false);
    }
  };

  const handleAddInstallation = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', instForm.title);
    fd.append('location', instForm.location);
    fd.append('capacityKw', instForm.capacityKw);
    if (instFile) fd.append('image', instFile);

    const res = await fetch('/api/installations', { method: 'POST', body: fd });
    if (res.ok) {
      toast({ title: 'Installation added!' });
      setInstForm({ title: '', location: '', capacityKw: '' });
      setInstFile(null);
      setCreateModal(null);
      loadAllData();
    }
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', clientForm.name);
    fd.append('location', clientForm.location);
    fd.append('systemSize', clientForm.systemSize);
    fd.append('review', clientForm.review);
    if (clientFile) fd.append('image', clientFile);

    const res = await fetch('/api/clients', { method: 'POST', body: fd });
    if (res.ok) {
      toast({ title: 'Client uploaded!' });
      setClientForm({ name: '', location: '', systemSize: '', review: '' });
      setClientFile(null);
      setCreateModal(null);
      loadAllData();
    }
  };

  const handleAddBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(blogForm).forEach(([k, v]) => fd.append(k, v));
    fd.append('published', 'true');
    if (blogFile) fd.append('coverImage', blogFile);

    const res = await fetch('/api/blogs', { method: 'POST', body: fd });
    if (res.ok) {
      toast({ title: 'Blog published!' });
      setBlogForm({
        title: '',
        category: 'Solar Guide',
        author: 'Sky Renewable Editorial',
        excerpt: '',
        content: '',
        metaTitle: '',
        metaDescription: '',
      });
      setBlogFile(null);
      setCreateModal(null);
      loadAllData();
    }
  };

  const toggleBlogPublished = async (id: string, published: boolean) => {
    await fetch('/api/blogs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, published }),
    });
    loadAllData();
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/branches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(branchForm),
    });
    if (res.ok) {
      toast({ title: 'Branch added!' });
      setBranchForm({
        name: '',
        label: '',
        address: '',
        phone: '',
        whatsapp: '',
        email: 'skyrenewable06@gmail.com',
        timings: 'Mon - Sat: 9:00 AM - 7:00 PM',
        warrantyInfo: 'Warranty & Solar Service Desk',
        mapUrl: '',
      });
      setCreateModal(null);
      loadAllData();
    }
  };

  const pendingUpdatesCount = useMemo(() => {
    const newC = contactQueries.filter((q) => q.status === 'New').length;
    const pendS = subsidyApps.filter((a) => a.status === 'Pending').length;
    return newC + pendS;
  }, [contactQueries, subsidyApps]);

  const queryLower = globalSearch.trim().toLowerCase();

  const filteredSubsidy = useMemo(() => {
    return subsidyApps.filter((a) => {
      const matchesSearch =
        !queryLower ||
        a.fullName.toLowerCase().includes(queryLower) ||
        a.phone.toLowerCase().includes(queryLower) ||
        a.refId.toLowerCase().includes(queryLower) ||
        a.address.toLowerCase().includes(queryLower);
      const matchesTab = statusTab === 'All' || a.status === statusTab;
      const matchesAdv =
        appliedStatuses.length === 0 || appliedStatuses.includes(a.status);
      return matchesSearch && matchesTab && matchesAdv;
    });
  }, [subsidyApps, queryLower, statusTab, appliedStatuses]);

  const filteredContacts = useMemo(() => {
    return contactQueries.filter((q) => {
      const full = `${q.firstName} ${q.lastName}`.toLowerCase();
      const matchesSearch =
        !queryLower ||
        full.includes(queryLower) ||
        q.phone.toLowerCase().includes(queryLower) ||
        q.email.toLowerCase().includes(queryLower) ||
        q.solution.toLowerCase().includes(queryLower);
      const matchesTab = statusTab === 'All' || q.status === statusTab;
      const matchesAdv =
        appliedStatuses.length === 0 || appliedStatuses.includes(q.status);
      return matchesSearch && matchesTab && matchesAdv;
    });
  }, [contactQueries, queryLower, statusTab, appliedStatuses]);

  const filteredInstallations = useMemo(() => {
    return installations.filter(
      (i) =>
        !queryLower ||
        i.title.toLowerCase().includes(queryLower) ||
        i.location.toLowerCase().includes(queryLower)
    );
  }, [installations, queryLower]);

  const filteredClients = useMemo(() => {
    return clients.filter(
      (c) =>
        !queryLower ||
        c.name.toLowerCase().includes(queryLower) ||
        c.location.toLowerCase().includes(queryLower)
    );
  }, [clients, queryLower]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchesSearch =
        !queryLower ||
        b.title.toLowerCase().includes(queryLower) ||
        b.category.toLowerCase().includes(queryLower);
      const statusLabel = b.published ? 'Published' : 'Draft';
      const matchesTab = statusTab === 'All' || statusLabel === statusTab;
      return matchesSearch && matchesTab;
    });
  }, [blogs, queryLower, statusTab]);

  const filteredBranches = useMemo(() => {
    return branches.filter(
      (b) =>
        !queryLower ||
        b.name.toLowerCase().includes(queryLower) ||
        b.address.toLowerCase().includes(queryLower)
    );
  }, [branches, queryLower]);

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <p className="text-sm font-semibold text-slate-500">Loading Admin Panel...</p>
      </main>
    );
  }

  const navItems: { key: TabKey; label: string; icon: React.ElementType; count?: number }[] = [
    { key: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'subsidy', label: 'Subsidy Apps', icon: FileCheck2, count: subsidyApps.length },
    { key: 'contact', label: 'Contact Queries', icon: MessageSquare, count: contactQueries.length },
    { key: 'installations', label: 'Installations', icon: Zap, count: installations.length },
    { key: 'clients', label: 'Clients', icon: Users, count: clients.length },
    { key: 'blogs', label: 'Blogs & SEO', icon: BookOpen, count: blogs.length },
    { key: 'branches', label: 'Branches', icon: Building2, count: branches.length },
  ];

  const sectionMeta: Record<
    TabKey,
    { title: string; createLabel?: string; createType?: 'installations' | 'clients' | 'blogs' | 'branches' }
  > = {
    overview: { title: 'Dashboard Overview' },
    subsidy: { title: 'Subsidy Applications' },
    contact: { title: 'Contact Us Queries' },
    installations: {
      title: 'Installations',
      createLabel: 'Add installation',
      createType: 'installations',
    },
    clients: {
      title: 'Clients',
      createLabel: 'Upload client',
      createType: 'clients',
    },
    blogs: {
      title: 'Blogs & SEO',
      createLabel: 'Create new blog',
      createType: 'blogs',
    },
    branches: {
      title: 'Branches & Warranty',
      createLabel: 'Add branch',
      createType: 'branches',
    },
  };

  const statusTabsForActive = (() => {
    if (activeTab === 'subsidy') {
      return [
        { label: 'All', count: subsidyApps.length },
        { label: 'Pending', count: subsidyApps.filter((a) => a.status === 'Pending').length },
        { label: 'Verified', count: subsidyApps.filter((a) => a.status === 'Verified').length },
        { label: 'Approved', count: subsidyApps.filter((a) => a.status === 'Approved').length },
        { label: 'Rejected', count: subsidyApps.filter((a) => a.status === 'Rejected').length },
      ];
    }
    if (activeTab === 'contact') {
      return [
        { label: 'All', count: contactQueries.length },
        { label: 'New', count: contactQueries.filter((q) => q.status === 'New').length },
        { label: 'Contacted', count: contactQueries.filter((q) => q.status === 'Contacted').length },
        { label: 'Closed', count: contactQueries.filter((q) => q.status === 'Closed').length },
      ];
    }
    if (activeTab === 'blogs') {
      return [
        { label: 'All', count: blogs.length },
        { label: 'Published', count: blogs.filter((b) => b.published).length },
        { label: 'Draft', count: blogs.filter((b) => !b.published).length },
      ];
    }
    return [];
  })();

  const filterOptions =
    activeTab === 'subsidy'
      ? ['Pending', 'Verified', 'Approved', 'Rejected']
      : activeTab === 'contact'
        ? ['New', 'Contacted', 'Closed']
        : [];

  return (
    <div className="min-h-screen bg-white flex text-[#0F172A]">
      {/* MOBILE SIDEBAR BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#F8FAFC] border-r border-[#E2E8F0] flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Brand Card */}
          <div className="flex items-center justify-between bg-white border border-[#E2E8F0] rounded-xl p-2.5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-bold text-sm">
                <Zap className="size-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0F172A] leading-tight">
                  Sky Renewable
                </p>
                <p className="text-[11px] text-[#64748B] leading-tight">
                  Solar Admin Panel
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-700"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Updates Pill */}
          <button
            type="button"
            onClick={() => switchTab('subsidy')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-[#334155] hover:bg-white transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Bell className="size-4 text-[#64748B]" />
              Updates
            </span>
            {pendingUpdatesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none">
                {pendingUpdatesCount}
              </span>
            )}
          </button>

          {/* Main Nav */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchTab(item.key)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-semibold transition-all ${
                    active
                      ? 'bg-white text-[#2563EB] shadow-xs border border-[#E2E8F0]'
                      : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`size-4 ${
                        active ? 'text-[#2563EB]' : 'text-[#64748B]'
                      }`}
                    />
                    {item.label}
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`text-[11px] font-bold ${
                        active ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Links / Favourite */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-1.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Quick Pages
            </p>
            <Link
              href="/apply-now"
              target="_blank"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#475569] hover:bg-white transition-colors"
            >
              <span className="size-2 rounded-full bg-emerald-500" />
              Apply Now Form
            </Link>
            <Link
              href="/contact-us"
              target="_blank"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#475569] hover:bg-white transition-colors"
            >
              <span className="size-2 rounded-full bg-blue-500" />
              Contact &amp; Branches
            </Link>
            <Link
              href="/qr"
              target="_blank"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#475569] hover:bg-white transition-colors"
            >
              <QrCode className="size-3.5 text-[#64748B]" />
              QR Code Poster
            </Link>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-[#E2E8F0] space-y-1">
          <button
            type="button"
            onClick={loadAllData}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#475569] hover:bg-white transition-colors"
          >
            <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
            Sync Data
          </button>
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#475569] hover:bg-white transition-colors"
          >
            <KeyRound className="size-4" />
            Account Settings
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="h-16 border-b border-[#E2E8F0] px-4 md:px-8 flex items-center justify-between gap-4 bg-white sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#475569]"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </button>
            <div className="relative flex-1">
              <Search className="size-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder=""
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#2563EB] px-3 py-1.5 rounded-lg border border-[#E2E8F0]"
            >
              Visit Website <ExternalLink className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="flex items-center gap-2 pl-2 hover:opacity-80 transition-opacity"
              title="Admin Profile & Settings"
            >
              <div className="size-8 rounded-full bg-[#14213D] text-white flex items-center justify-center text-xs font-bold">
                SR
              </div>
              <span className="hidden md:inline text-xs font-semibold text-[#0F172A]">
                {passForm.newUsername || 'Sky Admin'}
              </span>
            </button>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <div className="p-4 md:p-8 space-y-6 flex-1 bg-white">
          {/* TITLE + VIEW TOGGLE + CREATE BUTTON */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-bold text-[#0F172A]">
              {sectionMeta[activeTab].title}
            </h1>

            <div className="flex items-center gap-2.5">
              {activeTab !== 'overview' && (
                <div className="inline-flex rounded-lg border border-[#E2E8F0] p-0.5 bg-[#F8FAFC]">
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      viewMode === 'list'
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <ListIcon className="size-3.5" /> List
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('card')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      viewMode === 'card'
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <LayoutGrid className="size-3.5" /> Card
                  </button>
                </div>
              )}

              {sectionMeta[activeTab].createType && (
                <Button
                  size="sm"
                  onClick={() =>
                    setCreateModal(sectionMeta[activeTab].createType!)
                  }
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg h-9 px-4 text-xs font-semibold"
                >
                  <Plus className="size-3.5 mr-1.5" />
                  {sectionMeta[activeTab].createLabel}
                </Button>
              )}
            </div>
          </div>

          {/* STATUS TABS + ADVANCE FILTER BAR */}
          {statusTabsForActive.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-3 relative">
              <div className="flex flex-wrap items-center gap-1 sm:gap-4">
                {statusTabsForActive.map((t) => {
                  const active = statusTab === t.label;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setStatusTab(t.label)}
                      className={`inline-flex items-center gap-1.5 pb-2 -mb-[13px] px-1 text-xs font-semibold border-b-2 transition-colors ${
                        active
                          ? 'border-[#2563EB] text-[#0F172A]'
                          : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {t.label}
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                          active
                            ? 'bg-[#EEF2FF] text-[#2563EB]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filterOptions.length > 0 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftStatuses(appliedStatuses);
                      setFilterOpen((o) => !o);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      appliedStatuses.length > 0
                        ? 'border-[#2563EB] bg-[#EEF2FF] text-[#2563EB]'
                        : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <SlidersHorizontal className="size-3.5" />
                    Filter
                    {appliedStatuses.length > 0 && (
                      <span className="ml-1 px-1.5 rounded-full bg-[#2563EB] text-white text-[10px]">
                        {appliedStatuses.length}
                      </span>
                    )}
                  </button>

                  {/* ADVANCE FILTER POPOVER */}
                  {filterOpen && (
                    <div className="absolute right-0 mt-2 w-[320px] sm:w-[440px] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl z-40 overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0]">
                        <span className="text-xs font-bold text-[#0F172A]">
                          Advance Filter
                        </span>
                        <button
                          type="button"
                          onClick={() => setFilterOpen(false)}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-5 min-h-[200px]">
                        <div className="col-span-2 border-r border-[#E2E8F0] bg-[#F8FAFC] p-2 space-y-1">
                          <button
                            type="button"
                            onClick={() => setFilterCategory('status')}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold ${
                              filterCategory === 'status'
                                ? 'bg-white text-[#2563EB] shadow-xs'
                                : 'text-[#475569]'
                            }`}
                          >
                            <span>Status</span>
                            <ChevronRight className="size-3.5" />
                          </button>
                        </div>
                        <div className="col-span-3 p-3 space-y-2">
                          {filterOptions.map((opt) => {
                            const checked = draftStatuses.includes(opt);
                            return (
                              <label
                                key={opt}
                                className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-[#F8FAFC] cursor-pointer text-xs font-medium text-[#0F172A]"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftStatuses((prev) =>
                                      prev.includes(opt)
                                        ? prev.filter((x) => x !== opt)
                                        : [...prev, opt]
                                    )
                                  }
                                  className={`size-4 rounded border flex items-center justify-center ${
                                    checked
                                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                      : 'border-[#CBD5E1] bg-white'
                                  }`}
                                >
                                  {checked && <Check className="size-3" />}
                                </button>
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() => setDraftStatuses([])}
                          className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] underline"
                        >
                          Clear all
                        </button>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFilterOpen(false)}
                            className="h-8 text-xs rounded-lg"
                          >
                            Close
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setAppliedStatuses(draftStatuses);
                              setFilterOpen(false);
                            }}
                            className="h-8 text-xs rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <OverviewCard
                title="Subsidy Applications"
                value={subsidyApps.length}
                sub={`${subsidyApps.filter((a) => a.status === 'Pending').length} Pending Review`}
                onClick={() => switchTab('subsidy')}
              />
              <OverviewCard
                title="Contact Us Queries"
                value={contactQueries.length}
                sub={`${contactQueries.filter((q) => q.status === 'New').length} New Leads`}
                onClick={() => switchTab('contact')}
              />
              <OverviewCard
                title="Total Installations"
                value={installations.length}
                sub="Synced with Website"
                onClick={() => switchTab('installations')}
              />
              <OverviewCard
                title="Uploaded Clients"
                value={clients.length}
                sub="Live on Home Page"
                onClick={() => switchTab('clients')}
              />
              <OverviewCard
                title="Published Blogs"
                value={blogs.filter((b) => b.published).length}
                sub={`${blogs.length} Total Posts`}
                onClick={() => switchTab('blogs')}
              />
              <OverviewCard
                title="Active Branches"
                value={branches.length}
                sub="Warranty & Service Desks"
                onClick={() => switchTab('branches')}
              />
            </div>
          )}

          {/* SUBSIDY APPLICATIONS */}
          {activeTab === 'subsidy' &&
            (filteredSubsidy.length === 0 ? (
              <EmptyState text="No subsidy applications match your filter." />
            ) : viewMode === 'card' ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredSubsidy.map((app) => {
                  const docsCount = [
                    app.aadhaarDocUrl,
                    app.panDocUrl,
                    app.billDocUrl,
                    app.bankDocUrl,
                    app.photoUrl,
                  ].filter(Boolean).length;
                  const pct = Math.round((docsCount / 5) * 100);
                  return (
                    <div
                      key={app.id}
                      onClick={() => setSelectedSubsidy(app)}
                      className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/50 rounded-2xl p-5 space-y-4 hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          {app.photoUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={app.photoUrl}
                              alt={app.fullName}
                              className="size-11 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                            />
                          )}
                          <div>
                            <p className="text-[11px] font-bold text-[#2563EB]">
                              {app.refId}
                            </p>
                            <h3 className="text-base font-bold text-[#0F172A]">
                              {app.fullName}
                            </h3>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteItem('/api/subsidy', app.id, 'Application');
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                          <span className="flex items-center gap-1 font-medium">
                            <FileText className="size-3.5" /> {docsCount}/5 Docs
                          </span>
                          <span>({pct}% uploaded)</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2563EB] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-[10px] text-[#94A3B8]">Mobile</p>
                          <p className="font-semibold text-[#0F172A]">{app.phone}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#94A3B8]">Submitted</p>
                          <p className="font-medium text-[#475569] flex items-center gap-1">
                            <Calendar className="size-3" />
                            {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {app.email && (
                        <p className="text-xs text-[#2563EB] font-medium truncate">
                          {app.email}
                        </p>
                      )}

                      <p className="text-xs text-[#64748B] line-clamp-2">
                        {app.address}
                      </p>

                      {/* Doc Links (In-Page View & Direct Download) */}
                      <div
                        className="flex flex-wrap gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {[
                          { label: 'Aadhaar', url: app.aadhaarDocUrl },
                          { label: 'PAN Card', url: app.panDocUrl },
                          { label: 'Electricity Bill', url: app.billDocUrl },
                          { label: 'Passbook', url: app.bankDocUrl },
                          { label: 'Site Photo', url: app.photoUrl },
                        ]
                          .filter((d) => Boolean(d.url))
                          .map((doc) => (
                            <button
                              key={doc.label}
                              type="button"
                              onClick={() =>
                                setDocPreview({ label: doc.label, url: doc.url })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#EEF2FF] text-[#2563EB] px-2.5 py-1 rounded-md hover:bg-[#DBEAFE]"
                            >
                              <Eye className="size-3" /> {doc.label}
                            </button>
                          ))}
                      </div>

                      {/* Pills & Status Switcher */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                            ₹{app.monthlyBill}/mo
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                              STATUS_STYLES[app.status] || ''
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <select
                          value={app.status}
                          onChange={(e) =>
                            updateSubsidyStatus(app.id, e.target.value)
                          }
                          className="text-[11px] font-semibold border border-[#E2E8F0] rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Verified">Verified</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="border border-[#E2E8F0] rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="p-3.5 font-semibold">Ref ID</th>
                      <th className="p-3.5 font-semibold">Applicant</th>
                      <th className="p-3.5 font-semibold">Monthly Bill</th>
                      <th className="p-3.5 font-semibold">Email ID</th>
                      <th className="p-3.5 font-semibold">Status</th>
                      <th className="p-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredSubsidy.map((app) => (
                      <tr
                        key={app.id}
                        onClick={() => setSelectedSubsidy(app)}
                        className="hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <td className="p-3.5 font-bold text-[#2563EB]">{app.refId}</td>
                        <td className="p-3.5">
                          <p className="font-bold text-[#0F172A]">{app.fullName}</p>
                          <p className="text-[#64748B]">{app.phone}</p>
                        </td>
                        <td className="p-3.5 font-semibold">₹{app.monthlyBill}</td>
                        <td className="p-3.5 text-[#475569]">
                          {app.email || '—'}
                        </td>
                        <td className="p-3.5" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={app.status}
                            onChange={(e) =>
                              updateSubsidyStatus(app.id, e.target.value)
                            }
                            className="border border-[#E2E8F0] rounded-lg px-2 py-1 text-xs font-semibold"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Verified">Verified</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                        <td
                          className="p-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              deleteItem('/api/subsidy', app.id, 'Application')
                            }
                            className="text-rose-500 hover:text-rose-700 p-1"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* CONTACT QUERIES */}
          {activeTab === 'contact' &&
            (filteredContacts.length === 0 ? (
              <EmptyState text="No contact queries match your filter." />
            ) : viewMode === 'card' ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredContacts.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A]">
                          {q.firstName} {q.lastName}
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          {q.phone} • {q.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteItem('/api/contact', q.id, 'Query')}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#334155] leading-relaxed bg-[#F8FAFC] p-3 rounded-xl">
                      {q.message || 'No message provided.'}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                          {q.solution}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                            STATUS_STYLES[q.status] || ''
                          }`}
                        >
                          {q.status}
                        </span>
                      </div>
                      <select
                        value={q.status}
                        onChange={(e) => updateContactStatus(q.id, e.target.value)}
                        className="text-[11px] font-semibold border border-[#E2E8F0] rounded-lg px-2 py-1 bg-white"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-[#E2E8F0] rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="p-3.5 font-semibold">Name</th>
                      <th className="p-3.5 font-semibold">Contact</th>
                      <th className="p-3.5 font-semibold">Solution</th>
                      <th className="p-3.5 font-semibold">Message</th>
                      <th className="p-3.5 font-semibold">Status</th>
                      <th className="p-3.5 font-semibold text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredContacts.map((q) => (
                      <tr key={q.id} className="hover:bg-[#F8FAFC]">
                        <td className="p-3.5 font-bold text-[#0F172A]">
                          {q.firstName} {q.lastName}
                        </td>
                        <td className="p-3.5">
                          <p>{q.phone}</p>
                          <p className="text-[#64748B]">{q.email}</p>
                        </td>
                        <td className="p-3.5">{q.solution}</td>
                        <td className="p-3.5 max-w-xs truncate">{q.message}</td>
                        <td className="p-3.5">
                          <select
                            value={q.status}
                            onChange={(e) =>
                              updateContactStatus(q.id, e.target.value)
                            }
                            className="border border-[#E2E8F0] rounded-lg px-2 py-1 text-xs font-semibold"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              deleteItem('/api/contact', q.id, 'Query')
                            }
                            className="text-rose-500 hover:text-rose-700 p-1"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* INSTALLATIONS */}
          {activeTab === 'installations' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredInstallations.map((inst) => (
                <div
                  key={inst.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="relative h-44 bg-[#F8FAFC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={inst.imageUrl}
                      alt={inst.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        {inst.title}
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        {inst.location} • {inst.capacityKw}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteItem('/api/installations', inst.id, 'Installation')
                      }
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CLIENTS */}
          {activeTab === 'clients' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClients.map((cli) => (
                <div
                  key={cli.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cli.imageUrl}
                        alt={cli.name}
                        className="size-12 rounded-xl object-cover border border-[#E2E8F0]"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {cli.name}
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          {cli.location} • {cli.systemSize}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteItem('/api/clients', cli.id, 'Client')}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  {cli.review && (
                    <p className="text-xs text-[#475569] italic">
                      &ldquo;{cli.review}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* BLOGS & SEO */}
          {activeTab === 'blogs' && (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredBlogs.map((blog) => (
                <div
                  key={blog.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#2563EB] bg-[#EEF2FF] px-2.5 py-0.5 rounded-md">
                        {blog.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteItem('/api/blogs', blog.id, 'Blog')}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                      {blog.title}
                    </h3>
                    <p className="text-xs text-[#64748B] line-clamp-3">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                    <Link
                      href={`/blog/${blog.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      View SEO Page <ExternalLink className="size-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBlogPublished(blog.id, !blog.published)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                        blog.published
                          ? STATUS_STYLES.Published
                          : STATUS_STYLES.Draft
                      }`}
                    >
                      {blog.published ? 'Published' : 'Draft'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BRANCHES */}
          {activeTab === 'branches' && (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredBranches.map((br) => (
                <div
                  key={br.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#2563EB] bg-[#EEF2FF] px-2.5 py-0.5 rounded-md">
                        {br.label}
                      </span>
                      <h3 className="text-base font-bold text-[#0F172A] mt-2">
                        {br.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteItem('/api/branches', br.id, 'Branch')}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#475569]">{br.address}</p>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {br.phone} • {br.timings}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md inline-block">
                    {br.warrantyInfo}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CREATE MODAL */}
      {createModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCreateModal(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">
                {createModal === 'installations' && 'Add New Installation'}
                {createModal === 'clients' && 'Upload New Client'}
                {createModal === 'blogs' && 'Publish New SEO Blog'}
                {createModal === 'branches' && 'Add New Branch'}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModal(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="size-5" />
              </button>
            </div>

            {createModal === 'installations' && (
              <form onSubmit={handleAddInstallation} className="space-y-3">
                <Input
                  required
                  placeholder=""
                  value={instForm.title}
                  onChange={(e) =>
                    setInstForm({ ...instForm, title: e.target.value })
                  }
                />
                <Input
                  required
                  placeholder=""
                  value={instForm.location}
                  onChange={(e) =>
                    setInstForm({ ...instForm, location: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={instForm.capacityKw}
                  onChange={(e) =>
                    setInstForm({ ...instForm, capacityKw: e.target.value })
                  }
                />
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setInstFile(e.target.files?.[0] || null)}
                />
                <Button type="submit" className="w-full bg-[#2563EB] text-white">
                  Save Installation
                </Button>
              </form>
            )}

            {createModal === 'clients' && (
              <form onSubmit={handleAddClient} className="space-y-3">
                <Input
                  required
                  placeholder=""
                  value={clientForm.name}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, name: e.target.value })
                  }
                />
                <Input
                  required
                  placeholder=""
                  value={clientForm.location}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, location: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={clientForm.systemSize}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, systemSize: e.target.value })
                  }
                />
                <Textarea
                  placeholder=""
                  value={clientForm.review}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, review: e.target.value })
                  }
                />
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setClientFile(e.target.files?.[0] || null)}
                />
                <Button type="submit" className="w-full bg-[#2563EB] text-white">
                  Upload Client
                </Button>
              </form>
            )}

            {createModal === 'blogs' && (
              <form onSubmit={handleAddBlog} className="space-y-3">
                <Input
                  required
                  placeholder=""
                  value={blogForm.title}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, title: e.target.value })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder=""
                    value={blogForm.category}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, category: e.target.value })
                    }
                  />
                  <Input
                    placeholder=""
                    value={blogForm.author}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, author: e.target.value })
                    }
                  />
                </div>
                <Textarea
                  required
                  placeholder=""
                  value={blogForm.excerpt}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, excerpt: e.target.value })
                  }
                />
                <Textarea
                  placeholder=""
                  className="min-h-[110px]"
                  value={blogForm.content}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, content: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={blogForm.metaTitle}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, metaTitle: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={blogForm.metaDescription}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, metaDescription: e.target.value })
                  }
                />
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBlogFile(e.target.files?.[0] || null)}
                />
                <Button type="submit" className="w-full bg-[#2563EB] text-white">
                  Publish Blog Post
                </Button>
              </form>
            )}

            {createModal === 'branches' && (
              <form onSubmit={handleAddBranch} className="space-y-3">
                <Input
                  required
                  placeholder=""
                  value={branchForm.name}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, name: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={branchForm.label}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, label: e.target.value })
                  }
                />
                <Textarea
                  required
                  placeholder=""
                  value={branchForm.address}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, address: e.target.value })
                  }
                />
                <Input
                  required
                  placeholder=""
                  value={branchForm.phone}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, phone: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={branchForm.whatsapp}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, whatsapp: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={branchForm.warrantyInfo}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, warrantyInfo: e.target.value })
                  }
                />
                <Input
                  placeholder=""
                  value={branchForm.timings}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, timings: e.target.value })
                  }
                />
                <Button type="submit" className="w-full bg-[#2563EB] text-white">
                  Add Branch
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SUBSIDY APPLICATION FULL DETAIL MODAL */}
      {selectedSubsidy && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedSubsidy(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-bold text-[#2563EB]">
                  {selectedSubsidy.refId} •{' '}
                  {new Date(selectedSubsidy.createdAt).toLocaleString()}
                </p>
                <h2 className="text-xl font-bold text-[#0F172A] mt-0.5">
                  {selectedSubsidy.fullName}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedSubsidy.status}
                  onChange={(e) =>
                    updateSubsidyStatus(selectedSubsidy.id, e.target.value)
                  }
                  className="text-xs font-bold border border-[#E2E8F0] rounded-lg px-3 py-1.5 bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Verified">Verified</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSelectedSubsidy(null)}
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
              <div>
                <p className="text-[#64748B]">Mobile Number</p>
                <p className="font-bold text-[#0F172A] text-sm">
                  {selectedSubsidy.phone}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Email ID</p>
                <p className="font-bold text-[#2563EB] text-sm break-all">
                  {selectedSubsidy.email || '—'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Monthly Electricity Bill</p>
                <p className="font-bold text-emerald-700 text-sm">
                  ₹{selectedSubsidy.monthlyBill}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Application Status</p>
                <span
                  className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                    STATUS_STYLES[selectedSubsidy.status] || ''
                  }`}
                >
                  {selectedSubsidy.status}
                </span>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[#64748B]">Installation Address</p>
                <p className="font-semibold text-[#0F172A] mt-0.5">
                  {selectedSubsidy.address}
                </p>
              </div>
            </div>

            {/* DOCUMENTS LIST (VIEW IN-PAGE + DIRECT DOWNLOAD) */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Uploaded Documents
              </h3>
              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
                {[
                  { label: 'Aadhaar Card', url: selectedSubsidy.aadhaarDocUrl },
                  { label: 'PAN Card', url: selectedSubsidy.panDocUrl },
                  { label: 'Electricity Bill', url: selectedSubsidy.billDocUrl },
                  { label: 'Bank Passbook', url: selectedSubsidy.bankDocUrl },
                  { label: 'Site Photo', url: selectedSubsidy.photoUrl },
                ].map((doc) => (
                  <div
                    key={doc.label}
                    className="flex items-center justify-between px-4 py-3 bg-white text-xs"
                  >
                    <span className="font-bold text-[#0F172A]">{doc.label}</span>
                    {doc.url ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setDocPreview({ label: doc.label, url: doc.url })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF2FF] text-[#2563EB] font-semibold hover:bg-[#DBEAFE]"
                        >
                          <Eye className="size-3.5" /> View
                        </button>
                        <a
                          href={
                            doc.url.includes('/api/files/')
                              ? `${doc.url}?download=1`
                              : doc.url
                          }
                          download
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] text-white font-semibold hover:bg-[#1E293B]"
                        >
                          <Download className="size-3.5" /> Download
                        </a>
                      </div>
                    ) : (
                      <span className="text-[#94A3B8]">Not uploaded</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IN-PAGE DOCUMENT VIEWER OVERLAY */}
      {docPreview && (
        <div
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDocPreview(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <h3 className="text-sm font-bold text-[#0F172A]">
                {docPreview.label}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={
                    docPreview.url.includes('/api/files/')
                      ? `${docPreview.url}?download=1`
                      : docPreview.url
                  }
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
                >
                  <Download className="size-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setDocPreview(null)}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-slate-600 hover:text-slate-900"
                  aria-label="Close document viewer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-[#0F172A]/5 p-4 overflow-auto flex items-center justify-center min-h-[380px]">
              {docPreview.url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={docPreview.url}
                  title={docPreview.label}
                  className="w-full h-[70vh] rounded-xl bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={docPreview.url}
                  alt={docPreview.label}
                  className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION WARNING DIALOG */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setPendingDelete(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Delete {pendingDelete.label}?
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Are you sure you want to permanently remove this{' '}
                  {pendingDelete.label.toLowerCase()}? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE ADMIN PASSWORD MODAL */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPasswordModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Admin Account Settings
              </h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3">
              {profileStep === 'edit' && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">
                      Username *
                    </label>
                    <Input
                      required
                      minLength={3}
                      placeholder=""
                      value={passForm.newUsername}
                      onChange={(e) =>
                        setPassForm({ ...passForm, newUsername: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">
                      Recovery Email (for OTP &amp; Reset) *
                    </label>
                    <Input
                      required
                      type="email"
                      placeholder=""
                      value={passForm.newEmail}
                      onChange={(e) =>
                        setPassForm({ ...passForm, newEmail: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#334155]">
                        Current Password *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowProfilePass((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline"
                      >
                        {showProfilePass ? (
                          <>
                            <EyeOff className="size-3" /> Hide Passwords
                          </>
                        ) : (
                          <>
                            <Eye className="size-3" /> Show Passwords
                          </>
                        )}
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        required
                        type={showProfilePass ? 'text' : 'password'}
                        placeholder=""
                        value={passForm.currentPassword}
                        onChange={(e) =>
                          setPassForm({
                            ...passForm,
                            currentPassword: e.target.value,
                          })
                        }
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowProfilePass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showProfilePass ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">
                      New Password (leave blank to keep current)
                    </label>
                    <div className="relative">
                      <Input
                        type={showProfilePass ? 'text' : 'password'}
                        minLength={8}
                        placeholder=""
                        value={passForm.newPassword}
                        onChange={(e) =>
                          setPassForm({ ...passForm, newPassword: e.target.value })
                        }
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowProfilePass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showProfilePass ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  {passForm.newPassword && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#334155]">
                        Confirm New Password
                      </label>
                      <Input
                        required
                        type={showProfilePass ? 'text' : 'password'}
                        minLength={8}
                        placeholder=""
                        value={passForm.confirmPassword}
                        onChange={(e) =>
                          setPassForm({
                            ...passForm,
                            confirmPassword: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                  <Button type="submit" className="w-full bg-[#2563EB] text-white">
                    Save Changes
                  </Button>
                </>
              )}

              {profileStep === 'confirm' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-xs text-amber-900">
                    <p className="font-bold text-sm">Confirm Profile Update</p>
                    <p>
                      Are you sure you want to update your Admin account? An OTP will
                      be sent to your current registered email for verification.
                    </p>
                    <div className="bg-white/80 rounded-lg p-2.5 space-y-1 text-[#0F172A]">
                      <p>
                        <strong>Username:</strong> {passForm.newUsername}
                      </p>
                      <p>
                        <strong>Email:</strong> {passForm.newEmail}
                      </p>
                      {passForm.newPassword && (
                        <p>
                          <strong>Password:</strong> Will be updated
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setProfileStep('edit')}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={sendingProfileOtp}
                      className="flex-1 bg-[#2563EB] text-white"
                    >
                      {sendingProfileOtp ? 'Sending OTP...' : 'Confirm & Send OTP'}
                    </Button>
                  </div>
                </div>
              )}

              {profileStep === 'otp' && (
                <div className="space-y-3">
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-medium">
                    OTP sent to <strong>{profileOtpSentTo}</strong>
                  </p>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#334155]">
                      Enter 6-Digit OTP *
                    </label>
                    <Input
                      required
                      placeholder=""
                      value={passForm.otp}
                      onChange={(e) =>
                        setPassForm({ ...passForm, otp: e.target.value })
                      }
                      className="tracking-widest font-bold text-center"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setProfileStep('edit')}
                      className="shrink-0"
                    >
                      Back
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={sendingProfileOtp}
                      onClick={handleRequestProfileOtp}
                      className="shrink-0"
                    >
                      Resend
                    </Button>
                    <Button
                      type="submit"
                      disabled={changingPass}
                      className="flex-1 bg-[#048037] hover:bg-[#03692d] text-white"
                    >
                      {changingPass ? 'Verifying...' : 'Verify OTP & Save'}
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function OverviewCard({
  title,
  value,
  sub,
  onClick,
}: {
  title: string;
  value: number;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl p-5 text-left transition-all hover:shadow-md"
    >
      <p className="text-xs font-semibold text-[#64748B]">{title}</p>
      <p className="text-3xl font-black text-[#0F172A] mt-2">{value}</p>
      <p className="text-[11px] font-medium text-[#2563EB] mt-1">{sub}</p>
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="border border-dashed border-[#CBD5E1] rounded-2xl p-12 text-center">
      <p className="text-sm text-[#64748B]">{text}</p>
    </div>
  );
}
