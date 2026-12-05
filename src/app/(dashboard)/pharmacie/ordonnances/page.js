'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  FaSpinner, FaFileMedical, FaCheck, FaTruck, FaUser, FaUserMd,
  FaCalendarAlt, FaPills,
} from 'react-icons/fa';

const STATUT_LABEL = {
  emise: { label: 'En attente', color: 'bg-amber-100 text-amber-700' },
  validee: { label: 'Validée', color: 'bg-blue-100 text-blue-700' },
  delivree: { label: 'Délivrée', color: 'bg-emerald-100 text-emerald-700' },
  annulee: { label: 'Annulée', color: 'bg-rose-100 text-rose-700' },
};

function OrdonnanceCard({ ord, mode, onAction, busy }) {
  const st = STATUT_LABEL[ord.statut] || STATUT_LABEL.emise;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <FaFileMedical className="text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate">
              Ordonnance #{ord._id.slice(-6).toUpperCase()}
            </p>
            <p className="text-xs text-slate-500">
              {new Date(ord.createdAt).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${st.color}`}>
          {st.label}
        </span>
      </div>

      <div className="space-y-1.5 text-xs text-slate-600 mb-3">
        <div className="flex items-center gap-2">
          <FaUser className="text-slate-400" />
          <span className="truncate">
            {ord.patient?.prenom} {ord.patient?.nom}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <FaUserMd className="text-slate-400" />
          <span className="truncate">
            Dr. {ord.expert?.prenom} {ord.expert?.nom}
          </span>
        </div>
      </div>

      <div className="bg-slate-50 rounded-lg p-3 mb-3">
        <p className="text-xs font-medium text-slate-700 mb-2 flex items-center gap-1.5">
          <FaPills /> {ord.lignes?.length || 0} médicament(s)
        </p>
        <ul className="space-y-1">
          {(ord.lignes || []).slice(0, 3).map((l, i) => (
            <li key={i} className="text-xs text-slate-600">
              • <span className="font-medium">{l.medicament}</span> — {l.dosage} ({l.duree})
            </li>
          ))}
          {(ord.lignes?.length || 0) > 3 && (
            <li className="text-xs text-slate-500 italic">
              + {ord.lignes.length - 3} autre(s)
            </li>
          )}
        </ul>
      </div>

      {mode === 'disponible' && (
        <button
          onClick={() => onAction(ord, 'valider')}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
        >
          <FaCheck /> Prendre en charge
        </button>
      )}
      {mode === 'mine' && ord.statut === 'validee' && (
        <button
          onClick={() => onAction(ord, 'delivrer')}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
        >
          <FaTruck /> Marquer comme délivrée
        </button>
      )}
    </div>
  );
}

export default function PharmacieOrdonnancesPage() {
  const [tab, setTab] = useState('disponibles');
  const [data, setData] = useState({ disponibles: [], mesOrdonnances: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/pharmacie/ordonnances');
    const d = await res.json();
    setData(d);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleAction(ord, action) {
    if (action === 'delivrer' && !confirm('Marquer cette ordonnance comme délivrée ?')) return;
    setBusyId(ord._id);
    const res = await fetch(`/api/pharmacie/ordonnances/${ord._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    setBusyId(null);
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Erreur');
      return;
    }
    load();
  }

  const list = tab === 'disponibles' ? data.disponibles : data.mesOrdonnances;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Ordonnances</h1>
        <p className="text-slate-600 mt-1">Prenez en charge et délivrez les ordonnances</p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {[
          { id: 'disponibles', label: 'Disponibles', count: data.disponibles.length },
          { id: 'mine', label: 'Mes ordonnances', count: data.mesOrdonnances.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label} <span className="ml-1 text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">{t.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaFileMedical className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">
            {tab === 'disponibles' ? 'Aucune ordonnance disponible.' : 'Aucune ordonnance prise en charge.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((ord) => (
            <OrdonnanceCard
              key={ord._id}
              ord={ord}
              mode={tab === 'disponibles' ? 'disponible' : 'mine'}
              onAction={handleAction}
              busy={busyId === ord._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
