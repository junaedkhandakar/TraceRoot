import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Languages } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import { Card, CardBody } from '@/components/ui/Card';
import { UserRole } from '@/types/domain';

export function RegisterPage() {
  const { register } = useAuth();
  const { lang, setLang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('farmer');
  const [organization, setOrganization] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password, role, organization });
      if (role === 'farmer') setLang('bn');
      showToast(lang === 'bn' ? 'অ্যাকাউন্ট তৈরি হয়েছে!' : 'Account created! Welcome to TraceRoot.');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-surface px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-primary-active hover:bg-surface-container-low"
          >
            <Languages className="h-3.5 w-3.5 text-primary-container" />
            {lang === 'bn' ? 'English' : 'বাংলা'}
          </button>
        </div>

        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-active text-white shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-on-surface">
            {t('registerTitle')}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">{t('registerSubtitle')}</p>
        </div>

        <Card>
          <CardBody className="p-6">
            {error && (
              <div className="mb-4">
                <Alert variant="error">{error}</Alert>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label={t('fullNameLabel')}
                required
                placeholder={lang === 'bn' ? 'যেমন: হাসান মাহমুদ' : 'e.g., Hasan Mahmud'}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label={t('emailLabel')}
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Select
                label={t('roleLabel')}
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                options={[
                  { value: 'farmer', label: `${t('role_farmer')} (Farmer)` },
                  { value: 'buyer', label: `${t('role_buyer')} (Corporate Buyer)` },
                  { value: 'admin', label: `${t('role_admin')} (Admin)` },
                ]}
              />
              <Input
                label={t('orgLabel')}
                placeholder="e.g., Padma Agro Co-op"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
              <Input
                label={t('passwordLabel')}
                type="password"
                required
                hint={lang === 'bn' ? 'কমপক্ষে ৮ অক্ষর' : 'Minimum 8 characters'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                {t('createAccountBtn')}
              </Button>
            </form>
          </CardBody>
        </Card>

        <p className="text-center text-sm text-on-surface-variant">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="font-semibold text-primary-active hover:underline">
            {t('signInLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
