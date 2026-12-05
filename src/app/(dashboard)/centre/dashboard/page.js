'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FaSpinner, FaClipboardList, FaUsers, FaDoorOpen, FaCheckCircle,
  FaClock, FaChevronRight,
} from 'react-icons/fa';

export default function CentreDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/centre/stats')
      .then((r) => r.json())
      .then((d) => { setStats(d.stats); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!stats) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  const kpis = [
    { label: 'Places disponibles', value: stats.placesDisponibles, total: stats.placesTotal, icon: FaDoorOpen, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Programmes actifs', value: stats.programmesActifs, total: stats.programmes, icon: FaClipboardList, color: 'from-blue-500 to-blue-600' },
    { label: 'Admissions en attente', value: stats.enAttente, icon: FaClock, color: 'from-amber-500 to-amber-600' },
    { label: 'Patients acceptés', value: stats.acceptees, icon: FaCheckCircle, color: 'from-indigo-500 to-indigo-600' },
  ];

  const fillPct = stats.placesTotal > 0
    ? Math.round((stats.placesOccupees / stats.placesTotal) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tableau de bord centre</h1>
        <p className="text-slate-600 mt-1">Vue d&apos;ensemble de votre établissement</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`rounded-xl p-5 bg-gradient-to-br ${k.color} text-white shadow-sm`}>
              <Icon className="text-2xl opacity-90 mb-3" />
              <p className="text-3xl font-bold">
                {k.value}
                {k.total !== undefined && <span className="text-base font-normal opacity-80"> / {k.total}</span>}
              </p>
              <p className="text-sm font-medium mt-1">{k.label}</p>
            </div>
          );
        })}
      </div>

      {/* Occupancy */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900">Taux d&apos;occupation</h2>
          <span className="text-2xl font-bold text-slate-900">{fillPct}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              fillPct >= 90 ? 'bg-rose-500' : fillPct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${fillPct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2">
          {stats.placesOccupees} places occupées sur {stats.placesTotal} · {stats.placesDisponibles} disponibles
        </p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/centre/programmes"
          className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <p className="font-semibold text-slate-900">Gérer les programmes</p>
            <p className="text-sm text-slate-600 mt-1">Créer, modifier, suivre les places</p>
          </div>
          <FaChevronRight className="text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600 transition" />
        </Link>
        <Link
          href="/centre/admissions"
          className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <p className="font-semibold text-slate-900">Gérer les admissions</p>
            <p className="text-sm text-slate-600 mt-1">Accepter ou refuser les candidatures</p>
          </div>
          <FaChevronRight className="text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600 transition" />
        </Link>
      </div>
    </div>
  );
}
