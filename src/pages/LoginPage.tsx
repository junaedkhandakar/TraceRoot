import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Card, CardBody } from '@/components/ui/Card';
import { DEMO_PASSWORD } from '@/data/demoSeed';

export function LoginPage() {
  const { login } = useAuth();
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
      await login(email, password);
      showToast('Welcome back to TraceRoot.');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-stone-100 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900">
            Sign in to TraceRoot
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Agricultural digitization, market connectivity & traceability MVP
          </p>
        </div>

        <Card>
          <CardBody className="space-y-5">
            {error && <Alert variant="error">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="submit" className="w-full" loading={submitting}>
                Sign In
              </Button>
            </form>

            <div className="border-t border-stone-200 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Quick Demo Accounts (Password: {DEMO_PASSWORD})
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('admin@traceroot.demo')}
                >
                  Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('farmer@traceroot.demo')}
                >
                  Farmer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('buyer@traceroot.demo')}
                >
                  Buyer
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <p className="text-center text-sm text-stone-600">
          New to TraceRoot?{' '}
          <Link to="/register" className="font-semibold text-emerald-800 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
