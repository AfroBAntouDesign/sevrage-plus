'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaCheck, FaTimes, FaUser, FaEnvelope, FaEye } from 'react-icons/fa';

export default function ValidationRessourcesList({ initialRessources }) {
  const router = useRouter();
  const [ressources, setRessources] = useState(initialRessources);
  const [loadingId, setLoadingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const handleAction = async (id, action, motifRefus = '') => {
    setLoadingId(id);
    const res = await fetch(`/api/ressources/${id}/valider`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, motifRefus }),
    });
    setLoadingId(null);

    if (res.ok) {
      setRessources((prev) => prev.filter((r) => r._id !== id));
      router.refresh();
    }
  };

  if (ressources.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <FaCheck className="text-5xl text-green-300 mx-auto mb-4" />
        <p className="text-slate-600">Aucune ressource en attente de validation</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {ressources.map((r) => {
        const isExpanded = expandedId === r._id;
        return (
          <div key={r._id} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                    En attente
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {r.type}
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-2 mb-2">
                  <FaUser /> {r.auteur?.prenom} {r.auteur?.nom}
                  <FaEnvelope className="ml-2" /> {r.auteur?.email}
                </p>
                <h3 className="font-semibold text-slate-900">{r.titre}</h3>
                <p className={`text-sm text-slate-600 mt-1 ${isExpanded ? '' : 'line-clamp-2'}`}>
                  {r.contenu}
                </p>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : r._id)}
                  className="text-xs text-blue-600 hover:underline mt-1 flex items-center gap-1"
                >
                  <FaEye /> {isExpanded ? 'Réduire' : 'Lire tout'}
                </button>
              </div>

              <div className="flex flex-col gap-2 min-w-[140px]">
                <button
                  onClick={() => handleAction(r._id, 'valider')}
                  disabled={loadingId === r._id}
                  className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                >
                  <FaCheck /> Valider
                </button>
                <button
                  onClick={() => {
                    const motif = prompt('Motif du refus (visible par le patient) :');
                    if (motif !== null) handleAction(r._id, 'refuser', motif);
                  }}
                  disabled={loadingId === r._id}
                  className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                >
                  <FaTimes /> Refuser
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}