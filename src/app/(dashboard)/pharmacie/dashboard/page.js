'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaPills, FaBook, FaInbox, FaFileMedical, FaChevronRight, FaSpinner } from 'react-icons/fa';

export default function PharmacieDashboard() {
  const [stats, setStats] = useState({ items: 0, publies: 0, notifs: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/pharmacie/store').then((r) => r.json()),
      fetch('/api/pharmacie/notifications').then((r) => r.json()),
    ]).then(([store, notifs]) => {
      const items = store.items || [];
      setStats({
        items: items.length,
        publies: items.filter((i) => i.publie).length,
        notifs: (notifs.notifications || []).filter((n) => !n.lu).length,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  }

  const cards = [
    { href: '/pharmacie/boutique', label: 'Ma boutique', value: stats.items, sub: `${stats.publies} publiés`, icon: FaPills, color: 'from-rose-500 to-rose-600' },
    { href: '/pharmacie/catalogue', label: 'Catalogue', value: '→', sub: 'Ajouter des médicaments', icon: FaBook, color: 'from-blue-500 to-blue-600' },
    { href: '/pharmacie/notifications', label: 'Notifications', value: stats.notifs, sub: 'non lues', icon: FaInbox, color: 'from-amber-500 to-amber-600' },
    { href: '/pharmacie/ordonnances', label: 'Ordonnances', value: '→', sub: 'À traiter', icon: FaFileMedical, color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tableau de bord pharmacie</h1>
        <p className="text-slate-600 mt-1">Gérez votre boutique et vos notifications</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className={`group relative overflow-hidden rounded-xl p-5 bg-gradient-to-br ${c.color} text-white shadow-sm hover:shadow-lg transition`}
            >
              <Icon className="text-2xl opacity-90 mb-3" />
              <p className="text-3xl font-bold">{c.value}</p>
              <p className="text-sm font-medium mt-1">{c.label}</p>
              <p className="text-xs opacity-80">{c.sub}</p>
              <FaChevronRight className="absolute bottom-4 right-4 opacity-50 group-hover:translate-x-1 transition" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
