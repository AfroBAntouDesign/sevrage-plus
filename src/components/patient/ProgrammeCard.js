'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaClock, FaUsers, FaMoneyBillWave, FaBuilding, FaCheck, FaPaperPlane,
} from 'react-icons/fa';

const TYPE_LABELS = {
  residentiel: 'Résidentiel',
  ambulatoire: 'Ambulatoire',
  mixte: 'Mixte',
};

const STATUT_LABELS = {
  en_attente: { label: 'Candidature en attente', color: 'bg-yellow-100 text-yellow-700' },
  acceptee: { label: 'Accepté', color: 'bg-green-100 text-green-700' },
  refusee: { label: 'Refusé', color: 'bg-red-100 text-red-700' },
  annulee: { label: 'Annulé', color: 'bg-slate-100 text-slate-700' },
  terminee: { label: 'Terminé', color: 'bg-blue-100 text-blue-700' },
};

export default function ProgrammeCard({ programme }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const monStatut = programme.monStatut;
  const statutInfo = monStatut ? STATUT_LABELS[monStatut] : null;

  const handlePostuler = async () => {
    setLoading(true);
    setError('');

    const res = await fetch('/api/admissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        programmeId: programme._id,
        messagePatient: message,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    setShowModal(false);
    router.refresh();
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            {programme.titre}
          </h3>
          <p className="text-sm text-slate-600 line-clamp-3 mb-4">
            {programme.description}
          </p>

          <div className="space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <FaClock className="text-slate-400" /> {programme.dureeJours} jours
            </p>
            <p className="flex items-center gap-2">
              <FaUsers className="text-slate-400" /> {programme.capacite} places
            </p>
            <p className="flex items-center gap-2">
              <FaMoneyBillWave className="text-slate-400" />
              {programme.prix > 0
                ? `${programme.prix.toLocaleString('fr-FR')} FCFA`
                : 'Gratuit'}
            </p>
            <p className="flex items-center gap-2">
              <FaBuilding className="text-slate-400" />
              {programme.centre?.nom} {programme.centre?.prenom}
            </p>
          </div>

          <span className="inline-block mt-3 text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
            {TYPE_LABELS[programme.typeAccompagnement] || programme.typeAccompagnement}
          </span>
        </div>

        <div className="mt-4">
          {statutInfo ? (
            <div className={`text-sm text-center py-2 rounded-lg font-medium ${statutInfo.color}`}>
              {statutInfo.label}
            </div>
          ) : (
            <button
              onClick={() => setShowModal(true)}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
            >
              <FaPaperPlane /> Postuler
            </button>
          )}
        </div>
      </div>

      {/* Modal de candidature */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Postuler à « {programme.titre} »
            </h3>

            {error && (
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
                {error}
              </div>
            )}

            <label className="block text-sm font-medium text-slate-700 mb-2">
              Message au centre (optionnel)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={1000}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Expliquez brièvement votre situation..."
            />

            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={handlePostuler}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50"
              >
                {loading ? 'Envoi...' : 'Envoyer ma candidature'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}