'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaCheck, FaTruck, FaUser, FaEnvelope, FaPhone } from 'react-icons/fa';

const STATUT_LABELS = {
  emise: { label: 'À valider', color: 'bg-yellow-100 text-yellow-700' },
  validee: { label: 'Validée', color: 'bg-blue-100 text-blue-700' },
  delivree: { label: 'Délivrée', color: 'bg-green-100 text-green-700' },
  annulee: { label: 'Annulée', color: 'bg-red-100 text-red-700' },
};

export default function PharmacieOrdonnancesList({ initialOrdonnances }) {
  const router = useRouter();
  const [ordonnances, setOrdonnances] = useState(initialOrdonnances);
  const [loadingId, setLoadingId] = useState(null);

  const updateStatut = async (id, statut) => {
    setLoadingId(id);
    const res = await fetch(`/api/ordonnances/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut }),
    });
    setLoadingId(null);

    if (res.ok) {
      setOrdonnances((prev) =>
        prev.map((o) => (o._id === id ? { ...o, statut } : o))
      );
      router.refresh();
    }
  };

  if (ordonnances.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <p className="text-slate-600">Aucune ordonnance reçue</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {ordonnances.map((o) => {
        const statut = STATUT_LABELS[o.statut] || STATUT_LABELS.emise;
        return (
          <div key={o._id} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                    {statut.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    Dr. {o.expert?.prenom} {o.expert?.nom}
                  </span>
                </div>

                <p className="font-medium text-slate-900 flex items-center gap-2">
                  <FaUser className="text-slate-400" />
                  {o.patient?.prenom} {o.patient?.nom}
                </p>

                <div className="flex flex-wrap gap-3 mt-1 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <FaEnvelope className="text-slate-400" /> {o.patient?.email}
                  </span>
                  {o.patient?.telephone && (
                    <span className="flex items-center gap-1">
                      <FaPhone className="text-slate-400" /> {o.patient?.telephone}
                    </span>
                  )}
                </div>

                <ul className="mt-3 space-y-1 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                  {o.lignes.map((l, i) => (
                    <li key={i}>
                      <strong>{l.medicament}</strong> — {l.dosage}, {l.duree}
                      {l.instructions && <span className="text-slate-500"> ({l.instructions})</span>}
                    </li>
                  ))}
                </ul>
                {o.notes && <p className="text-sm text-slate-500 mt-2 italic">{o.notes}</p>}
              </div>

              <div className="flex flex-col gap-2 min-w-[140px]">
                {o.statut === 'emise' && (
                  <button
                    onClick={() => updateStatut(o._id, 'validee')}
                    disabled={loadingId === o._id}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    <FaCheck /> Valider
                  </button>
                )}
                {o.statut === 'validee' && (
                  <button
                    onClick={() => updateStatut(o._id, 'delivree')}
                    disabled={loadingId === o._id}
                    className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    <FaTruck /> Délivrer
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}