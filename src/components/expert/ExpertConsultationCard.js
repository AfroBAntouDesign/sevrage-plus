'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaCheck, FaTimes, FaPlay,FaPrescriptionBottleAlt, FaPlus, FaTrash,
   FaStop,FaClock, FaUser, FaVideo, FaPhone,
} from 'react-icons/fa';

const STATUT_LABELS = {
  demandee: { label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  confirmee: { label: 'Confirmée', color: 'bg-green-100 text-green-700' },
  en_cours: { label: 'En cours', color: 'bg-blue-100 text-blue-700' },
  terminee: { label: 'Terminée', color: 'bg-slate-100 text-slate-700' },
  annulee: { label: 'Annulée', color: 'bg-red-100 text-red-700' },
};

export default function ExpertConsultationCard({ consultation }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showRapport, setShowRapport] = useState(false);
  const [compteRendu, setCompteRendu] = useState(consultation.compteRendu || '');
  const [error, setError] = useState('');
  const [showOrdonnance, setShowOrdonnance] = useState(false);
    const [lignes, setLignes] = useState([{ medicament: '', dosage: '', duree: '', instructions: '' }]);
    const [notesOrdo, setNotesOrdo] = useState('');

  const statut = STATUT_LABELS[consultation.statut] || STATUT_LABELS.demandee;

  const updateStatut = async (nouveauStatut, extra = {}) => {
    setLoading(true);
    setError('');

    const res = await fetch(`/api/consultations/${consultation._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut: nouveauStatut, ...extra }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Erreur');
      return;
    }

    router.refresh();
  };

  const handleSaveRapport = async () => {
    await updateStatut('terminee', { compteRendu });
    setShowRapport(false);
  };
    const handlePrescrire = async () => {
  setLoading(true);
  setError('');

  const res = await fetch('/api/ordonnances', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId: consultation.patient?._id?.toString(),
      consultationId: consultation._id,
      lignes: lignes.filter((l) => l.medicament && l.dosage && l.duree),
      notes: notesOrdo,
    }),
  });

  const data = await res.json();
  setLoading(false);

  if (!res.ok) {
    setError(data.error || 'Erreur');
    return;
  }

  setShowOrdonnance(false);
  setLignes([{ medicament: '', dosage: '', duree: '', instructions: '' }]);
  setNotesOrdo('');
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
    <div className="p-5">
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
            <FaUser className="text-slate-400" />
            {consultation.patient?.prenom} {consultation.patient?.nom}
          </p>

          <p className="text-sm text-slate-600 mt-2">{consultation.motif}</p>

          <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
            <FaClock /> {dateStr}
          </p>

          {consultation.compteRendu && (
            <div className="mt-3 p-3 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium text-slate-600 mb-1">Compte-rendu :</p>
              <p className="text-sm text-slate-700">{consultation.compteRendu}</p>
            </div>
          )}

          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        {/* Actions */}
<div className="flex flex-col gap-2 min-w-[140px]">
  {consultation.statut === 'demandee' && (
    <>
      <button
        onClick={() => updateStatut('confirmee')}
        disabled={loading}
        className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
      >
        <FaCheck /> Confirmer
      </button>
      <button
        onClick={() => updateStatut('annulee')}
        disabled={loading}
        className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
      >
        <FaTimes /> Refuser
      </button>
    </>
  )}

  {consultation.statut === 'confirmee' && (
    <>
      <button
        onClick={() => updateStatut('en_cours')}
        disabled={loading}
        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
      >
        <FaPlay /> Démarrer
      </button>
      <button
        onClick={() => updateStatut('annulee')}
        disabled={loading}
        className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
      >
        <FaTimes /> Annuler
      </button>
    </>
  )}

  {consultation.statut === 'en_cours' && (
    <button
      onClick={() => setShowRapport(true)}
      disabled={loading}
      className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
    >
      <FaStop /> Terminer
    </button>
  )}

  {/* ✅ Bouton Prescrire — indépendant, visible sur en_cours et terminee */}
  {['en_cours', 'terminee'].includes(consultation.statut) && (
    <button
      onClick={() => setShowOrdonnance(true)}
      className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
    >
      <FaPrescriptionBottleAlt /> Prescrire
    </button>
  )}
</div>
      </div>

      {/* Modal compte-rendu */}
      {showRapport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Compte-rendu de consultation
            </h3>
            <textarea
              value={compteRendu}
              onChange={(e) => setCompteRendu(e.target.value)}
              rows={6}
              maxLength={2000}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Rédigez votre compte-rendu..."
            />
            <p className="text-xs text-slate-400 mt-1">{compteRendu.length}/2000</p>
            <div className="flex gap-3 mt-4 justify-end">
              <button
                onClick={() => setShowRapport(false)}
                className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveRapport}
                disabled={loading}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg disabled:opacity-50"
              >
                Terminer la consultation
              </button>
            </div>
          </div>
        </div>
      )}

      {showOrdonnance && (
  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">
        Prescrire des médicaments
      </h3>

      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {lignes.map((ligne, idx) => (
          <div key={idx} className="p-3 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Médicament {idx + 1}</span>
              {lignes.length > 1 && (
                <button
                  onClick={() => setLignes(lignes.filter((_, i) => i !== idx))}
                  className="text-red-600 hover:text-red-700"
                >
                  <FaTrash />
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="Nom du médicament"
              value={ligne.medicament}
              onChange={(e) => {
                const newLignes = [...lignes];
                newLignes[idx].medicament = e.target.value;
                setLignes(newLignes);
              }}
              className="w-full text-black px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Dosage (ex: 500mg)"
                value={ligne.dosage}
                onChange={(e) => {
                  const newLignes = [...lignes];
                  newLignes[idx].dosage = e.target.value;
                  setLignes(newLignes);
                }}
                className="w-full text-black px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Durée (ex: 7 jours)"
                value={ligne.duree}
                onChange={(e) => {
                  const newLignes = [...lignes];
                  newLignes[idx].duree = e.target.value;
                  setLignes(newLignes);
                }}
                className="w-full text-black px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Instructions (optionnel)"
              value={ligne.instructions}
              onChange={(e) => {
                const newLignes = [...lignes];
                newLignes[idx].instructions = e.target.value;
                setLignes(newLignes);
              }}
              className="w-full text-black px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        ))}

        <button
          onClick={() => setLignes([...lignes, { medicament: '', dosage: '', duree: '', instructions: '' }])}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-400 text-slate-600 hover:text-blue-600 py-2 rounded-lg text-sm font-medium"
        >
          <FaPlus /> Ajouter un médicament
        </button>

        <textarea
          value={notesOrdo}
          onChange={(e) => setNotesOrdo(e.target.value)}
          rows={2}
          placeholder="Notes pour le patient ou la pharmacie (optionnel)"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none"
        />
      </div>

      <div className="flex gap-3 justify-end mt-4">
        <button
          onClick={() => setShowOrdonnance(false)}
          className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
        >
          Annuler
        </button>
        <button
          onClick={handlePrescrire}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg disabled:opacity-50"
        >
          {loading ? 'Envoi...' : 'Émettre l\'ordonnance'}
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}