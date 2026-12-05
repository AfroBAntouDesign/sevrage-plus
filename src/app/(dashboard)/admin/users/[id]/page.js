'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaSpinner, FaToggleOn, FaToggleOff } from 'react-icons/fa';

const ROLE_BADGE = {
  patient: 'bg-emerald-100 text-emerald-700',
  expert: 'bg-indigo-100 text-indigo-700',
  centre: 'bg-amber-100 text-amber-700',
  pharmacie: 'bg-rose-100 text-rose-700',
  admin: 'bg-slate-200 text-slate-700',
};

const ROLE_OPTIONS = ['patient', 'expert', 'centre', 'pharmacie', 'admin', 'partenaire', 'gouvernement'];

export default function AdminUserProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/users/${id}`);
    if (!res.ok) { setError('Impossible de charger l\'utilisateur'); setLoading(false); return; }
    const data = await res.json();
    setUser(data.user);
    setLoading(false);
  }

  useEffect(() => { if (id) load(); }, [id]);

  async function patch(payload) {
    setSaving(true);
    await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    load();
  }

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (error || !user) return <div className="p-8 text-rose-600">{error || 'Introuvable'}</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <button onClick={() => router.push('/admin/users')} className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <FaArrowLeft /> Retour aux utilisateurs
      </button>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{user.prenom} {user.nom}</h1>
            <p className="text-slate-600 mt-1">{user.email}</p>
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_BADGE[user.role] || ''}`}>
                {user.role}
              </span>
              {user.actif ? (
                <span className="text-xs text-emerald-600 font-medium">● Actif</span>
              ) : (
                <span className="text-xs text-rose-600 font-medium">● Inactif</span>
              )}
              {user.emailVerifie ? (
                <span className="text-xs text-blue-600 font-medium">✓ Email vérifié</span>
              ) : (
                <span className="text-xs text-slate-500">Email non vérifié</span>
              )}
            </div>
          </div>
          <button
            onClick={() => patch({ actif: !user.actif })}
            disabled={saving}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
              user.actif
                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
            } disabled:opacity-50`}
          >
            {user.actif ? <FaToggleOff /> : <FaToggleOn />}
            {user.actif ? 'Désactiver le compte' : 'Activer le compte'}
          </button>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <dt className="text-xs uppercase text-slate-500 font-medium">Téléphone</dt>
            <dd className="text-slate-900 mt-1">{user.telephone || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500 font-medium">Adresse</dt>
            <dd className="text-slate-900 mt-1">{user.adresse || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500 font-medium">Inscription</dt>
            <dd className="text-slate-900 mt-1">{new Date(user.createdAt).toLocaleDateString('fr-FR')}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500 font-medium">Dernière modification</dt>
            <dd className="text-slate-900 mt-1">{new Date(user.updatedAt).toLocaleDateString('fr-FR')}</dd>
          </div>
        </dl>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Changer le rôle</h2>
          <div className="flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => patch({ role: r })}
                disabled={saving || r === user.role}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  r === user.role
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                } disabled:opacity-70`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
