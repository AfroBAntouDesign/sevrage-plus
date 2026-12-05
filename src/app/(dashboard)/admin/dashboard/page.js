'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FaUsers, FaUserMd, FaBuilding, FaPills, FaShieldAlt, FaUserInjured,
  FaArrowRight, FaClock, FaCheckCircle,
} from 'react-icons/fa';

const KPI_CONFIG = [
  { key: 'totalUsers', label: 'Utilisateurs', icon: FaUsers, color: 'bg-blue-100 text-blue-700' },
  { key: 'patients', label: 'Patients', icon: FaUserInjured, color: 'bg-emerald-100 text-emerald-700' },
  { key: 'experts', label: 'Experts', icon: FaUserMd, color: 'bg-indigo-100 text-indigo-700' },
  { key: 'centres', label: 'Centres', icon: FaBuilding, color: 'bg-amber-100 text-amber-700' },
  { key: 'pharmacies', label: 'Pharmacies', icon: FaPills, color: 'bg-rose-100 text-rose-700' },
  { key: 'admins', label: 'Admins', icon: FaShieldAlt, color: 'bg-slate-200 text-slate-700' },
];

const QUICK_LINKS = [
  { href: '/admin/users', label: 'Gérer les utilisateurs', desc: 'Voir, filtrer, activer/désactiver', color: 'from-blue-500 to-blue-600' },
  { href: '/admin/centres', label: 'Gérer les centres', desc: 'Centres de désintoxication', color: 'from-emerald-500 to-emerald-600' },
  { href: '/admin/ressources', label: 'Valider les ressources', desc: 'Contenus soumis par les experts', color: 'from-indigo-500 to-indigo-600' },
  { href: '/admin/parametres', label: 'Paramètres', desc: 'Configuration de la plateforme', color: 'from-slate-600 to-slate-700' },
];

const ROLE_LABEL = {
  patient: 'Patient', expert: 'Expert', centre: 'Centre',
  pharmacie: 'Pharmacie', admin: 'Admin',
};

const ROLE_BADGE = {
  patient: 'bg-emerald-100 text-emerald-700',
  expert: 'bg-indigo-100 text-indigo-700',
  centre: 'bg-amber-100 text-amber-700',
  pharmacie: 'bg-rose-100 text-rose-700',
  admin: 'bg-slate-200 text-slate-700',
};

const MONTH_LABEL = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { setError('Erreur de chargement (' + e + ')'); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-slate-500">Chargement du tableau de bord…</div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-rose-600">{error || 'Aucune donnée.'}</div>
    );
  }

  const maxActivity = Math.max(1, ...data.activity.map((a) => a.count));

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
          Tableau de bord administrateur
        </h1>
        <p className="text-slate-600 mt-1">
          Vue d&apos;ensemble de la plateforme SEVRAGE +
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {KPI_CONFIG.map(({ key, label, icon: Icon, color }) => (
          <div
            key={key}
            className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition"
          >
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon />
            </div>
            <p className="text-2xl font-bold text-slate-900">{data.kpis[key]}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`group relative overflow-hidden rounded-xl p-5 bg-gradient-to-br ${link.color} text-white shadow-sm hover:shadow-lg transition`}
          >
            <p className="font-semibold">{link.label}</p>
            <p className="text-xs opacity-80 mt-1">{link.desc}</p>
            <FaArrowRight className="absolute bottom-4 right-4 opacity-50 group-hover:translate-x-1 transition" />
          </Link>
        ))}
      </div>

      {/* Row: Recent users + Pending resources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent signups */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Inscriptions récentes</h2>
            <Link href="/admin/users" className="text-sm text-blue-600 hover:underline">
              Voir tout
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.recentUsers.length === 0 && (
              <p className="p-5 text-sm text-slate-500">Aucun utilisateur.</p>
            )}
            {data.recentUsers.map((u) => (
              <div key={u._id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {u.prenom} {u.nom}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_BADGE[u.role] || 'bg-slate-100 text-slate-700'}`}>
                  {ROLE_LABEL[u.role] || u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending resources */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Ressources en attente</h2>
            <Link href="/admin/ressources" className="text-sm text-blue-600 hover:underline">
              Valider
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.pendingResources.length === 0 && (
              <p className="p-5 text-sm text-slate-500 flex items-center gap-2">
                <FaCheckCircle className="text-emerald-500" /> Aucune ressource en attente.
              </p>
            )}
            {data.pendingResources.map((r) => (
              <div key={r._id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{r.titre}</p>
                  <p className="text-xs text-slate-500">
                    {r.type} · {r.auteur?.prenom} {r.auteur?.nom}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 font-medium flex items-center gap-1">
                  <FaClock className="text-[10px]" /> En attente
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity chart */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Inscriptions (6 derniers mois)</h2>
        {data.activity.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune donnée d&apos;activité.</p>
        ) : (
          <div className="flex items-end gap-2 h-40">
            {data.activity.map((a) => (
              <div key={`${a._id.year}-${a._id.month}`} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-xs text-slate-500 mb-1">{a.count}</span>
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-md transition-all hover:from-blue-600 hover:to-blue-500"
                  style={{ height: `${(a.count / maxActivity) * 100}%`, minHeight: '6px' }}
                />
                <span className="text-[10px] text-slate-500 mt-1">{MONTH_LABEL[a._id.month - 1]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
