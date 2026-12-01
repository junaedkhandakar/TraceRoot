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
      <div className="hidden flex-col justify-between bg-primary-active p-10 text-white lg:col-span-5 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight">TraceRoot</span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-on-primary-fixed-variant">
              AgriTech & Traceability MVP
            </span>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-container/30 bg-primary-container/10 px-3 py-1 text-xs font-semibold text-primary-fixed">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-container" />
              {lang === 'bn' ? 'বাংলা ও ইংরেজি সাপোর্ট' : 'Preliminary Concept Validation'}
            </span>
            <h2 className="text-3xl font-bold leading-tight tracking-tight">
              {lang === 'bn'
                ? 'মাটি থেকে ক্রেতা পর্যন্ত স্বচ্ছ কৃষি সাপ্লাই চেইন।'
                : 'Transparent agricultural supply chains, from soil to buyer.'}
            </h2>
            <p className="text-sm leading-relaxed text-on-primary-fixed-variant">
              {lang === 'bn'
                ? 'কৃষকদের জন্য বাংলা মোবাইল অ্যাপ এবং ক্রেতা ও অ্যাডমিনদের জন্য পূর্ণাঙ্গ ড্যাশবোর্ড।'
                : 'Bangla mobile-first experience for Bangladeshi farmers, plus a full procurement & operations dashboard for buyers and admins.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary-active p-2 text-primary-container">
                <Sprout className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'কৃষক মোবাইল অ্যাপ (বাংলা)' : 'Farmer Mobile App (বাংলা)'}
                </p>
                <p className="text-xs text-on-primary-fixed-variant">
                  {lang === 'bn'
                    ? 'সহজ বাংলায় খামার, ফসল, ফলন ও কৃষি ঋণের হিসাব।'
                    : 'Mobile-first Bangla interface for farms, crops, and financing.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary-active p-2 text-primary-container">
                <Store className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'কর্পোরেট ক্রেতা বাজার' : 'Corporate Buyer Dashboard'}
                </p>
                <p className="text-xs text-on-primary-fixed-variant">
                  {lang === 'bn'
                    ? 'জেলা ও ফসল অনুযায়ী সরাসরি ক্রয় অনুরোধ।'
                    : 'Discover available produce by district, crop, and harvest window.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary-active p-2 text-primary-container">
                <QrCode className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {lang === 'bn' ? 'QR কোড ফসল ট্র্যাকিং' : 'QR Batch Provenance'}
                </p>
                <p className="text-xs text-on-primary-fixed-variant">
                  {lang === 'bn'
                    ? 'প্রতিটি ব্যাচের উৎপত্তি ও মান যাচাইয়ের পাবলিক QR।'
                    : 'Publicly verifiable batch origin, quality grade, and activity trail.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-info pt-5 text-xs text-on-primary-fixed-variant">
          <span>Zero-Backend SPA · LocalStorage Persistence</span>
          <span className="inline-flex items-center gap-1 text-on-primary-fixed-variant">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary-container" /> Demo Ready
          </span>
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="flex flex-col justify-center bg-surface px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-active text-white">
                <Leaf className="h-4 w-4" />
              </div>
              <span className="font-bold text-on-surface">TraceRoot</span>
            </div>
            <button
              type="button"
              onClick={toggleLang}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-primary-active hover:bg-surface-container-low"
            >
              <Languages className="h-3.5 w-3.5 text-primary-container" />
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-on-surface">
              {t('signInTitle')}
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">{t('signInSubtitle')}</p>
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

              <div className="border-t border-border pt-4">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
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

          <p className="text-center text-sm text-on-surface-variant">
            {t('newToTraceRoot')}{' '}
            <Link to="/register" className="font-semibold text-primary-active hover:underline">
              {t('createAccountLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
