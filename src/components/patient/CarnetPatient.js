'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaSave, FaLock, FaUnlock, FaUserMd, FaStethoscope,
  FaFileMedical, FaExclamationTriangle, FaCalendarAlt,
} from 'react-icons/fa';

const TYPE_ENTREE_LABELS = {
  consultation: { label: 'Consultation', icon: FaStethoscope, color: 'bg-blue-100 text-blue-700' },
  diagnostic: { label: 'Diagnostic', icon: FaExclamationTriangle, color: 'bg-orange-100 text-orange-700' },
  note: { label: 'Note', icon: FaFileMedical, color: 'bg-slate-100 text-slate-700' },
  examen: { label: 'Examen', icon: FaFileMedical, color: 'bg-purple-100 text-purple-700' },
  vaccination: { label: 'Vaccination', icon: FaFileMedical, color: 'bg-green-100 text-green-700' },
};

export default function CarnetPatient({ initialCarnet, initialEntrees }) {
  const router = useRouter();
  const [carnet, setCarnet] = useState(initialCarnet);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const res = await fetch('/api/carnet', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(carnet),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    setSuccess('Carnet enregistré avec succès');
    router.refresh();
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mon carnet de santé</h1>
        <p className="text-slate-500">
          Vos informations médicales, accessibles uniquement par vous et les experts
          avec votre consentement
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        {/* Section : Informations médicales */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaStethoscope className="text-blue-600" /> Informations médicales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Groupe sanguin
              </label>
              <select
                value={carnet.groupeSanguin}
                onChange={(e) => setCarnet({ ...carnet, groupeSanguin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Non renseigné</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Date de début de sevrage
              </label>
              <input
                type="date"
                value={carnet.dateDebutSevrage}
                onChange={(e) => setCarnet({ ...carnet, dateDebutSevrage: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Allergies connues
              </label>
              <textarea
                value={carnet.allergies}
                onChange={(e) => setCarnet({ ...carnet, allergies: e.target.value })}
                rows={2}
                maxLength={1000}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Ex: pénicilline, arachides..."
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Antécédents médicaux
              </label>
              <textarea
                value={carnet.antecedents}
                onChange={(e) => setCarnet({ ...carnet, antecedents: e.target.value })}
                rows={3}
                maxLength={2000}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Maladies passées, opérations, hospitalisations..."
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Traitements en cours
              </label>
              <textarea
                value={carnet.traitementsEnCours}
                onChange={(e) => setCarnet({ ...carnet, traitementsEnCours: e.target.value })}
                rows={2}
                maxLength={1000}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Médicaments actuels, posologies..."
              />
            </div>
          </div>
        </div>

        {/* Section : Addiction */}
        <div className="pt-6 border-t border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaExclamationTriangle className="text-orange-500" /> Suivi de l'addiction
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Substance principale
              </label>
              <input
                type="text"
                value={carnet.substancePrincipale}
                onChange={(e) => setCarnet({ ...carnet, substancePrincipale: e.target.value })}
                maxLength={200}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: alcool, tabac, cannabis..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Niveau d'addiction
              </label>
              <select
                value={carnet.niveauAddiction}
                onChange={(e) => setCarnet({ ...carnet, niveauAddiction: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Non évalué</option>
                <option value="leger">Léger</option>
                <option value="modere">Modéré</option>
                <option value="severe">Sévère</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section : Contact d'urgence */}
        <div className="pt-6 border-t border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaUserMd className="text-purple-600" /> Contact d'urgence
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nom
              </label>
              <input
                type="text"
                value={carnet.contactUrgenceNom}
                onChange={(e) => setCarnet({ ...carnet, contactUrgenceNom: e.target.value })}
                maxLength={200}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Téléphone
              </label>
              <input
                type="tel"
                value={carnet.contactUrgenceTelephone}
                onChange={(e) => setCarnet({ ...carnet, contactUrgenceTelephone: e.target.value })}
                maxLength={30}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Relation
              </label>
              <input
                type="text"
                value={carnet.contactUrgenceRelation}
                onChange={(e) => setCarnet({ ...carnet, contactUrgenceRelation: e.target.value })}
                maxLength={100}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: mère, ami..."
              />
            </div>
          </div>
        </div>

        {/* Section : Consentements */}
        <div className="pt-6 border-t border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            {carnet.consentementPartageExperts ? (
              <FaUnlock className="text-green-600" />
            ) : (
              <FaLock className="text-slate-400" />
            )}
            Consentements de partage
          </h2>
          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={carnet.consentementPartageExperts}
                onChange={(e) =>
                  setCarnet({ ...carnet, consentementPartageExperts: e.target.checked })
                }
                className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p className="font-medium text-slate-900">Partager avec les experts</p>
                <p className="text-sm text-slate-600">
                  Permet aux experts de consulter votre carnet et d'y ajouter des notes
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={carnet.consentementPartageCentres}
                onChange={(e) =>
                  setCarnet({ ...carnet, consentementPartageCentres: e.target.checked })
                }
                className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p className="font-medium text-slate-900">Partager avec les centres</p>
                <p className="text-sm text-slate-600">
                  Permet aux centres de désintoxication de consulter votre dossier
                </p>
              </div>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <FaSave /> {saving ? 'Enregistrement...' : 'Enregistrer mon carnet'}
        </button>
      </form>

      {/* Historique des entrées */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <FaFileMedical className="text-blue-600" />
            Historique médical ({initialEntrees.length})
          </h2>
        </div>

        {initialEntrees.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            Aucune entrée pour le moment
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {initialEntrees.map((e) => {
              const typeInfo = TYPE_ENTREE_LABELS[e.type] || TYPE_ENTREE_LABELS.note;
              const Icon = typeInfo.icon;
              return (
                <li key={e._id} className="p-4">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeInfo.color} flex items-center gap-1`}>
                      <Icon /> {typeInfo.label}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <FaCalendarAlt />
                      {new Date(e.dateEntree).toLocaleDateString('fr-FR')}
                    </span>
                    {e.auteur && (
                      <span className="text-xs text-slate-500">
                        Par {e.auteur.prenom} {e.auteur.nom} ({e.auteur.role})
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
    </div>
  );
}