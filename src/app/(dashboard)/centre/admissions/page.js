'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  FaSpinner, FaCheck, FaTimes, FaUser, FaCalendarAlt, FaEnvelope,
  FaClipboardList, FaDoorOpen, FaFlagCheckered,
} from 'react-icons/fa';

const STATUT_BADGE = {
  en_attente: 'bg-amber-100 text-amber-700',
  acceptee: 'bg-emerald-100 text-emerald-700',
  refusee: 'bg-rose-100 text-rose-700',
  annulee: 'bg-slate-100 text-slate-700',
  terminee: 'bg-indigo-100 text-indigo-700',
};
const STATUT_LABEL = {
  en_attente: 'En attente', acceptee: 'Acceptée', refusee: 'Refusée',
  annulee: 'Annulée', terminee: 'Terminée',
};

export default function CentreAdmissionsPage() {
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [tab, setTab] = useState('en_attente');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/centre/admissions');
    const data = await res.json();
    setAdmissions(data.admissions || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function action(adm, act) {
    let reponse = '';
    if (act === 'refuser') {
      reponse = prompt('Raison du refus (optionnel) :') || '';
      if (reponse === null) return;
    }
    if (act === 'accepter' && !confirm('Accepter cette candidature ?')) return;
    if (act === 'terminer' && !confirm('Marquer comme terminée ?')) return;

    setBusyId(adm._id);
    const res = await fetch(`/api/centre/admissions/${adm._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: act, reponse }),
    });
    setBusyId(null);
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Erreur');
      return;
    }
    load();
  }

  const filtered = admissions.filter((a) => tab === 'all' || a.statut === tab);

  const tabs = [
    { id: 'en_attente', label: 'En attente' },
    { id: 'acceptee', label: 'Acceptées' },
    { id: 'refusee', label: 'Refusées' },
    { id: 'terminee', label: 'Terminées' },
    { id: 'all', label: 'Toutes' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Admissions</h1>
        <p className="text-slate-600 mt-1">Gérez les candidatures de vos patients</p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200 overflow-x-auto">
        {tabs.map((t) => {
          const count = t.id === 'all' ? admissions.length : admissions.filter((a) => a.statut === t.id).length;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition ${
                tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label} <span className="ml-1 text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaClipboardList className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Aucune candidature dans cette catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((adm) => (
            <div key={adm._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {adm.programme?.titre || 'Programme supprimé'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Date(adm.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUT_BADGE[adm.statut]}`}>
                  {STATUT_LABEL[adm.statut]}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-slate-700 bg-slate-50 rounded-lg p-3 mb-3">
                <div className="flex items-center gap-2">
                  <FaUser className="text-slate-400 text-xs" />
                  <span className="font-medium">{adm.patient?.prenom} {adm.patient?.nom}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <FaEnvelope className="text-slate-400" />
                  <span className="truncate">{adm.patient?.email}</span>
                </div>
                {adm.programme && (
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <FaDoorOpen className="text-slate-400" />
                    <span>{adm.programme.placesDisponibles} place(s) disponible(s) / {adm.programme.capacite}</span>
                  </div>
                )}
              </div>

              {adm.messagePatient && (
                <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-xs font-medium text-blue-900 mb-1">Message du patient :</p>
                  <p className="text-xs text-blue-800 italic">&laquo; {adm.messagePatient} &raquo;</p>
                </div>
              )}

              {adm.reponseCentre && (
                <div className="mb-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs font-medium text-slate-700 mb-1">Votre réponse :</p>
                  <p className="text-xs text-slate-600">{adm.reponseCentre}</p>
                </div>
              )}

              {adm.statut === 'en_attente' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => action(adm, 'accepter')}
                    disabled={busyId === adm._id}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
                  >
                    <FaCheck /> Accepter
                  </button>
                  <button
                    onClick={() => action(adm, 'refuser')}
                    disabled={busyId === adm._id}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg font-medium disabled:opacity-50"
                  >
                    <FaTimes /> Refuser
                  </button>
                </div>
              )}

              {adm.statut === 'acceptee' && (
                <button
                  onClick={() => action(adm, 'terminer')}
                  disabled={busyId === adm._id}
                  className="w-full inline-flex items-center justify-center gap-1.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
                >
                  <FaFlagCheckered /> Marquer terminée
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
