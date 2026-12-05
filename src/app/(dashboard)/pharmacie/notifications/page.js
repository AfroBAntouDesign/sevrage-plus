'use client';

import { useEffect, useState } from 'react';
import { FaBell, FaSpinner, FaCheck, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';

const TYPE_META = {
  avertissement: { icon: FaExclamationTriangle, color: 'bg-amber-100 text-amber-700' },
  info: { icon: FaInfoCircle, color: 'bg-blue-100 text-blue-700' },
  suspension: { icon: FaExclamationTriangle, color: 'bg-rose-100 text-rose-700' },
  retrait_medicament: { icon: FaExclamationTriangle, color: 'bg-rose-100 text-rose-700' },
};

export default function PharmacieNotificationsPage() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/pharmacie/notifications');
    const data = await res.json();
    setNotifs(data.notifications || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function markAllRead() {
    await fetch('/api/pharmacie/notifications', { method: 'PATCH' });
    load();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-600 mt-1">Messages et avertissements de l'administration</p>
        </div>
        {notifs.some((n) => !n.lu) && (
          <button onClick={markAllRead} className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium text-slate-700">
            <FaCheck /> Tout marquer comme lu
          </button>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : notifs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaBell className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Aucune notification.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifs.map((n) => {
            const meta = TYPE_META[n.type] || TYPE_META.info;
            const Icon = meta.icon;
            return (
              <div key={n._id} className={`bg-white border rounded-xl p-4 flex gap-4 ${!n.lu ? 'border-blue-200 shadow-sm' : 'border-slate-200'}`}>
                <div className={`w-10 h-10 rounded-lg ${meta.color} flex items-center justify-center shrink-0`}>
                  <Icon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-slate-900">{n.titre}</p>
                    {!n.lu && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                  </div>
                  <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-2">{new Date(n.createdAt).toLocaleString('fr-FR')}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
