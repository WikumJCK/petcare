'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        router.push('/dashboard');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('demo123');
    setError('');
    setLoading(true);
    try {
      const result = await login(demoEmail, 'demo123');
      if (result.success) {
        router.push('/dashboard');
      } else {
        setError(result.error || 'Demo login failed');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-paw-400 to-paw-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-paw-500/20">
            <span className="text-3xl">🐾</span>
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-dark-400 text-sm">Sign in to continue helping animals in need</p>
        </div>

        {/* Form */}
        <div className="glass-card p-6 sm:p-8">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-dark-300 block mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-dark-300 block mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-base justify-center shadow-lg shadow-paw-500/20"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-dark-700/50">
            <p className="text-xs text-dark-500 text-center mb-3">Try a demo account:</p>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => handleDemoLogin('priya@demo.com')} className="btn-secondary text-xs py-2 w-full justify-center" disabled={loading}>
                👤 Priya (User) — priya@demo.com
              </button>
              <button onClick={() => handleDemoLogin('ngo@demo.com')} className="btn-secondary text-xs py-2 w-full justify-center" disabled={loading}>
                🏥 Animal Aid (NGO) — ngo@demo.com
              </button>
              <button onClick={() => handleDemoLogin('admin@demo.com')} className="btn-secondary text-xs py-2 w-full justify-center" disabled={loading}>
                🛡️ Admin — admin@demo.com
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-dark-400 mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-paw-400 font-medium hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
