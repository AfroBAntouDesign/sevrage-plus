'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FaEnvelope, FaLock, FaCheckCircle } from 'react-icons/fa';

const DASHBOARDS = {
  patient: '/patient/dashboard',
  expert: '/expert/dashboard',
  centre: '/centre/dashboard',
  pharmacie: '/pharmacie/dashboard',
  admin: '/admin/dashboard',
  partenaire: '/partenaire/dashboard',
  gouvernement: '/gouvernement/dashboard',
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');
  const justRegistered = searchParams.get('registered') === 'true';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    let res;
    try {
      res = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      });
    } catch (err) {
      // NextAuth v5 throws TypeError when the server response has no `url`
      // (e.g. "Invalid callback URL" or a 500 error). Treat as login failure.
      if (err instanceof TypeError && err.message.includes('URL constructor')) {
        setLoading(false);
        setError('Email ou mot de passe incorrect');
        return;
      }
      setLoading(false);
      setError('Une erreur est survenue. Réessayez.');
      return;
    }

    setLoading(false);

    if (res?.error) {
      setError('Email ou mot de passe incorrect');
      return;
    }

    const sessionRes = await fetch('/api/auth/session');
    const session = await sessionRes.json();
    const role = session?.user?.role;

    if (callbackUrl && callbackUrl.startsWith('/')) {
      router.push(callbackUrl);
    } else if (role && DASHBOARDS[role]) {
      router.push(DASHBOARDS[role]);
    } else {
      router.push('/login');
    }
    router.refresh();
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-2">
        SEVRAGE <span className="text-orange-500">+</span>
      </h1>
      <p className="text-center text-slate-500 mb-6">Connexion à votre compte</p>

      {justRegistered && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
          <FaCheckCircle /> Compte créé avec succès. Connectez-vous.
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Email
          </label>
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-3.5 text-slate-400" />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full text-black pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="vous@exemple.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mot de passe
          </label>
          <div className="relative">
            <FaLock className="absolute left-3 top-3.5 text-slate-400" />
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full text-black pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Pas encore de compte ?{' '}
        <Link href="/register" className="text-blue-600 font-medium hover:underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}