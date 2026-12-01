import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, CheckCircle2, Sprout, QrCode, Store, Languages } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Card, CardBody } from '@/components/ui/Card';
import { DEMO_PASSWORD } from '@/data/demoSeed';

export function LoginPage() {
  const { login } = useAuth();
  const { lang, setLang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password);
      if (loggedIn.role === 'farmer') {
        setLang('bn');
      }
      showToast(loggedIn.role === 'farmer' ? 'ট্রেসরুটে স্বাগতম!' : 'Welcome back to TraceRoot.');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, targetRole: 'admin' | 'farmer' | 'buyer') => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setLang(targetRole === 'farmer' ? 'bn' : 'en');
    setError('');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Botanical Brand Panel */}
      <div className="hidden flex-col justify-between bg-[#0D2818] p-10 text-white lg:col-span-5 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10B981] text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight">TraceRoot</span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#74917B]">
              AgriTech & Traceability MVP
            </span>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#6FFBBE]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              {lang === 'bn' ? 'বাংলা ও ইংরেজি সাপোর্ট' : 'Preliminary Concept Validation'}
            </span>
            <h2 className="text-3xl font-bold leading-tight tracking-tight">
              {lang === 'bn'
                ? 'মাটি থেকে ক্রেতা পর্যন্ত স্বচ্ছ কৃষি সাপ্লাই চেইন।'
                : 'Transparent agricultural supply chains, from soil to buyer.'}
            </h2>
            <p className="text-sm leading-relaxed text-[#AFCEB6]">
              {lang === 'bn'
                ? 'কৃষকদের জন্য বাংলা মোবাইল অ্যাপ এবং ক্রেতা ও অ্যাডমিনদের জন্য পূর্ণাঙ্গ ড্যাশবোর্ড।'
                : 'Bangla mobile-first experience for Bangladeshi farmers, plus a full procurement & operations dashboard for buyers and admins.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#133522] p-2 text-[#10B981]">
                <Sprout className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'কৃষক মোবাইল অ্যাপ (বাংলা)' : 'Farmer Mobile App (বাংলা)'}
                </p>
                <p className="text-xs text-[#AFCEB6]">
                  {lang === 'bn'
                    ? 'সহজ বাংলায় খামার, ফসল, ফলন ও কৃষি ঋণের হিসাব।'
                    : 'Mobile-first Bangla interface for farms, crops, and financing.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#133522] p-2 text-[#10B981]">
                <Store className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'কর্পোরেট ক্রেতা বাজার' : 'Corporate Buyer Dashboard'}
                </p>
                <p className="text-xs text-[#AFCEB6]">
                  {lang === 'bn'
                    ? 'জেলা ও ফসল অনুযায়ী সরাসরি ক্রয় অনুরোধ।'
                    : 'Discover available produce by district, crop, and harvest window.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#133522] p-2 text-[#10B981]">
                <QrCode className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'QR কোড ফসল ট্র্যাকিং' : 'QR Batch Provenance'}
                </p>
                <p className="text-xs text-[#AFCEB6]">
                  {lang === 'bn'
                    ? 'প্রতিটি ব্যাচের উৎপত্তি ও মান যাচাইয়ের পাবলিক QR।'
                    : 'Publicly verifiable batch origin, quality grade, and activity trail.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#1B432B] pt-5 text-xs text-[#74917B]">
          <span>Zero-Backend SPA · LocalStorage Persistence</span>
          <span className="inline-flex items-center gap-1 text-[#AFCEB6]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" /> Demo Ready
          </span>
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="flex flex-col justify-center bg-[#FAF8F5] px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D2818] text-white">
                <Leaf className="h-4 w-4" />
              </div>
              <span className="font-bold text-[#0B1C30]">TraceRoot</span>
            </div>
            <button
              type="button"
              onClick={toggleLang}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3 py-1 text-xs font-semibold text-[#0D2818] hover:bg-stone-50"
            >
              <Languages className="h-3.5 w-3.5 text-[#10B981]" />
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0B1C30]">
              {t('signInTitle')}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">{t('signInSubtitle')}</p>
          </div>

          <Card>
            <CardBody className="space-y-5 p-6">
              {error && <Alert variant="error">{error}</Alert>}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label={t('emailLabel')}
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label={t('passwordLabel')}
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button type="submit" className="w-full" size="lg" loading={submitting}>
                  {t('signInBtn')}
                </Button>
              </form>

              <div className="border-t border-[#E7E5E0] pt-4">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {t('quickDemo')} (<span className="font-tabular">{DEMO_PASSWORD}</span>)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo('admin@traceroot.demo', 'admin')}
                  >
                    Admin
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo('farmer@traceroot.demo', 'farmer')}
                  >
                    কৃষক (Farmer)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo('buyer@traceroot.demo', 'buyer')}
                  >
                    Buyer
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          <p className="text-center text-sm text-[#64748B]">
            {t('newToTraceRoot')}{' '}
            <Link to="/register" className="font-semibold text-[#0D2818] hover:underline">
              {t('createAccountLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
