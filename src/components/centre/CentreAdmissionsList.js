'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaCheck, FaTimes, FaUser, FaEnvelope, FaPhone } from 'react-icons/fa';

const STATUT_LABELS = {
  en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  acceptee: { label: 'Acceptée', color: 'bg-green-100 text-green-700' },
  refusee: { label: 'Refusée', color: 'bg-red-100 text-red-700' },
  annulee: { label: 'Annulée', color: 'bg-slate-100 text-slate-700' },
  terminee: { label: 'Terminée', color: 'bg-blue-100 text-blue-700' },
};

export default function CentreAdmissionsList({ initialAdmissions }) {
  const router = useRouter();
  const [admissions, setAdmissions] = useState(initialAdmissions);
  const [loadingId, setLoadingId] = useState(null);

  const updateStatut = async (id, statut, reponseCentre = '') => {
    setLoadingId(id);
    const res = await fetch(`/api/admissions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut, reponseCentre }),
    });
    setLoadingId(null);

    if (res.ok) {
      setAdmissions((prev) =>
        prev.map((a) => (a._id === id ? { ...a, statut, reponseCentre } : a))
      );
      router.refresh();
    }
  };

  return (
    <div className="space-y-3">
      {admissions.map((a) => {
        const statut = STATUT_LABELS[a.statut] || STATUT_LABELS.en_attente;
        const isPending = a.statut === 'en_attente';

        return (
          <div key={a._id} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                    {statut.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    Programme : {a.programme?.titre}
                  </span>
                </div>

                <p className="font-medium text-slate-900 flex items-center gap-2">
                  <FaUser className="text-slate-400" />
                  {a.patient?.prenom} {a.patient?.nom}
                </p>

                <div className="flex flex-wrap gap-3 mt-1 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <FaEnvelope className="text-slate-400" /> {a.patient?.email}
                  </span>
                  {a.patient?.telephone && (
                    <span className="flex items-center gap-1">
                      <FaPhone className="text-slate-400" /> {a.patient?.telephone}
                    </span>
                  )}
                </div>

                {a.messagePatient && (
                  <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs font-medium text-slate-500 mb-1">Message du patient :</p>
                    <p className="text-sm text-slate-700">{a.messagePatient}</p>
                  </div>
                )}

                {a.reponseCentre && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-medium text-blue-700 mb-1">Votre réponse :</p>
                    <p className="text-sm text-slate-700">{a.reponseCentre}</p>
                  </div>
                )}
              </div>

              {isPending && (
                <div className="flex flex-col gap-2 min-w-[120px]">
                  <button
                    onClick={() => updateStatut(a._id, 'acceptee', 'Candidature acceptée. Nous vous contacterons prochainement.')}
                    disabled={loadingId === a._id}
                    className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    <FaCheck /> Accepter
                  </button>
                  <button
                    onClick={() => {
                      const raison = prompt('Raison du refus (optionnel) :');
                      if (raison !== null) updateStatut(a._id, 'refusee', raison);
                    }}
                    disabled={loadingId === a._id}
                    className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-3 py-2 rounded-lg transition disabled:opacity-50"
                  >
                    <FaTimes /> Refuser
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}