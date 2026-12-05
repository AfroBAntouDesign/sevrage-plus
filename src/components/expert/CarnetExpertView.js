'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FaArrowLeft, FaLock, FaPlus, FaTimes,
  FaCalendarAlt, FaStethoscope, FaExclamationTriangle, FaFileMedical,
} from 'react-icons/fa';

const TYPE_ENTREE_LABELS = {
  consultation: { label: 'Consultation', icon: FaStethoscope, color: 'bg-blue-100 text-blue-700' },
  diagnostic: { label: 'Diagnostic', icon: FaExclamationTriangle, color: 'bg-orange-100 text-orange-700' },
  note: { label: 'Note', icon: FaFileMedical, color: 'bg-slate-100 text-slate-700' },
  examen: { label: 'Examen', icon: FaFileMedical, color: 'bg-purple-100 text-purple-700' },
  vaccination: { label: 'Vaccination', icon: FaFileMedical, color: 'bg-green-100 text-green-700' },
};

const NIVEAU_LABELS = {
  leger: 'Léger',
  modere: 'Modéré',
  severe: 'Sévère',
};

export default function CarnetExpertView({ patient, carnet, entrees, hasConsent }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    type: 'note',
    titre: '',
    contenu: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    setError('');

    const res = await fetch('/api/carnet/entrees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId: patient._id, ...form }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    setShowModal(false);
    setForm({ type: 'note', titre: '', contenu: '' });
    router.refresh();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link
          href="/expert/patients"
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          <FaArrowLeft />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">
            Carnet de {patient.prenom} {patient.nom}
          </h1>
          <p className="text-slate-500 text-sm">
            {patient.email} · {patient.telephone || 'Pas de téléphone'}
          </p>
        </div>
        {hasConsent && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Ajouter une entrée
          </button>
        )}
      </div>

      {!hasConsent && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <FaLock className="text-4xl text-yellow-600 mx-auto mb-3" />
          <p className="font-medium text-yellow-900 mb-1">
            Le patient n'a pas donné son consentement
          </p>
          <p className="text-sm text-yellow-700">
            Ce patient n'a pas autorisé le partage de son carnet avec les experts.
            Vous ne pouvez pas consulter ni ajouter d'entrées.
          </p>
        </div>
      )}

      {hasConsent && carnet && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Informations médicales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Groupe sanguin</p>
              <p className="text-sm text-slate-900">{carnet.groupeSanguin || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Début de sevrage</p>
              <p className="text-sm text-slate-900">
                {carnet.dateDebutSevrage
                  ? new Date(carnet.dateDebutSevrage).toLocaleDateString('fr-FR')
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Substance</p>
              <p className="text-sm text-slate-900">{carnet.substancePrincipale || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Niveau d'addiction</p>
              <p className="text-sm text-slate-900">
                {NIVEAU_LABELS[carnet.niveauAddiction] || '—'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-slate-500 uppercase">Allergies</p>
              <p className="text-sm text-slate-900 whitespace-pre-wrap">
                {carnet.allergies || '—'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-slate-500 uppercase">Antécédents</p>
              <p className="text-sm text-slate-900 whitespace-pre-wrap">
                {carnet.antecedents || '—'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-slate-500 uppercase">
                Traitements en cours
              </p>
              <p className="text-sm text-slate-900 whitespace-pre-wrap">
                {carnet.traitementsEnCours || '—'}
              </p>
            </div>
          </div>
        </div>
      )}

      {hasConsent && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <FaFileMedical className="text-blue-600" />
              Historique médical ({entrees.length})
            </h2>
          </div>

          {entrees.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              Aucune entrée dans ce carnet
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {entrees.map((e) => {
                const typeInfo = TYPE_ENTREE_LABELS[e.type] || TYPE_ENTREE_LABELS.note;
                const Icon = typeInfo.icon;
                return (
                  <li key={e._id} className="p-4">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeInfo.color} flex items-center gap-1`}
                      >
                        <Icon /> {typeInfo.label}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <FaCalendarAlt />
                        {new Date(e.dateEntree).toLocaleDateString('fr-FR')}
                      </span>
                      {e.auteur && (
                        <span className="text-xs text-slate-500">
                          Par {e.auteur.prenom} {e.auteur.nom}
                        </span>
                      )}
                    </div>
                    <h3 className="font-medium text-slate-900">{e.titre}</h3>
                    <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                      {e.contenu}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Modal nouvelle entrée */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Nouvelle entrée dans le carnet
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <FaTimes />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="note">Note</option>
                  <option value="diagnostic">Diagnostic</option>
                  <option value="examen">Examen</option>
                  <option value="consultation">Consultation</option>
                  <option value="vaccination">Vaccination</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Titre
                </label>
                <input
                  type="text"
                  value={form.titre}
                  onChange={(e) => setForm({ ...form, titre: e.target.value })}
                  maxLength={200}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Suivi post-consultation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contenu
                </label>
                <textarea
                  value={form.contenu}
                  onChange={(e) => setForm({ ...form, contenu: e.target.value })}
                  rows={6}
                  maxLength={3000}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Notes cliniques, observations, prescriptions..."
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !form.titre || !form.contenu}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50"
              >
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}