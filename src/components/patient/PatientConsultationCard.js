'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaVideo, FaPhone, FaClock, FaUserMd,
  FaTimes, FaFileAlt, FaChevronDown, FaChevronUp,
} from 'react-icons/fa';

const STATUT_LABELS = {
  demandee: { label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  confirmee: { label: 'Confirmée', color: 'bg-green-100 text-green-700' },
  en_cours: { label: 'En cours', color: 'bg-blue-100 text-blue-700' },
  terminee: { label: 'Terminée', color: 'bg-slate-100 text-slate-700' },
  annulee: { label: 'Annulée', color: 'bg-red-100 text-red-700' },
};

export default function PatientConsultationCard({ consultation }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRapport, setShowRapport] = useState(false);

  const statut = STATUT_LABELS[consultation.statut] || STATUT_LABELS.demandee;
  const peutAnnuler = ['demandee', 'confirmee'].includes(consultation.statut);

  const handleAnnuler = async () => {
    if (!confirm('Voulez-vous vraiment annuler cette consultation ?')) return;

    setLoading(true);
    setError('');

    const res = await fetch(`/api/consultations/${consultation._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut: 'annulee' }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Erreur');
      return;
    }

    router.refresh();
  };

  const dateStr = new Date(consultation.dateHeure).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
              {statut.label}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 flex items-center gap-1">
              {consultation.type === 'video' ? <FaVideo /> : <FaPhone />}
              {consultation.type}
            </span>
          </div>

          <p className="font-medium text-slate-900 flex items-center gap-2">
            <FaUserMd className="text-slate-400" />
            Dr. {consultation.expert?.prenom} {consultation.expert?.nom}
          </p>

          <p className="text-sm text-slate-600 mt-1">{consultation.motif}</p>

          <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
            <FaClock /> {dateStr}
          </p>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 min-w-[140px]">
          {peutAnnuler && (
            <button
              onClick={handleAnnuler}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
            >
              <FaTimes /> Annuler
            </button>
          )}

          {consultation.compteRendu && (
            <button
              onClick={() => setShowRapport(!showRapport)}
              className="flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              <FaFileAlt />
              {showRapport ? 'Masquer' : 'Compte-rendu'}
              {showRapport ? <FaChevronUp /> : <FaChevronDown />}
            </button>
          )}
        </div>
      </div>

      {/* Compte-rendu dépliable */}
      {showRapport && consultation.compteRendu && (
        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <FaFileAlt className="text-blue-600" />
            Compte-rendu du Dr. {consultation.expert?.nom}
          </h4>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">
            {consultation.compteRendu}
          </p>
          {consultation.notesExpert && (
            <div className="mt-3 pt-3 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-1">Notes :</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {consultation.notesExpert}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}