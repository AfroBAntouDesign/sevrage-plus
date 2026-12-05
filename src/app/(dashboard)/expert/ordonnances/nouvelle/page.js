'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FaArrowLeft, FaPlus, FaTrash, FaPills, FaBrain, FaSave,
  FaSpinner, FaTimes, FaCheck,
} from 'react-icons/fa';

const EMPTY_MED = { medicament: '', dosage: '', duree: '', instructions: '' };
const EMPTY_EXO = { titre: '', description: '', frequence: '', duree: '' };

export default function NouvelleOrdonnanceExpertPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledPatientId = searchParams.get('patientId');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [tab, setTab] = useState('medicaments');

  const [meds, setMeds] = useState([{ ...EMPTY_MED }]);
  const [exos, setExos] = useState([]);

  useEffect(() => {
    // Load patients this expert has consulted
    fetch('/api/consultations')
      .then((r) => r.json())
      .then((data) => {
        const list = data.consultations || [];
        const uniq = new Map();
        list.forEach((c) => {
          if (c.patient?._id && !uniq.has(c.patient._id)) {
            uniq.set(c.patient._id, c.patient);
          }
        });
        setPatients([...uniq.values()]);
        if (prefilledPatientId) setPatientId(prefilledPatientId);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function updateMed(i, field, value) {
    const copy = [...meds];
    copy[i] = { ...copy[i], [field]: value };
    setMeds(copy);
  }
  function addMed() { setMeds([...meds, { ...EMPTY_MED }]); }
  function removeMed(i) { setMeds(meds.filter((_, idx) => idx !== i)); }

  function updateExo(i, field, value) {
    const copy = [...exos];
    copy[i] = { ...copy[i], [field]: value };
    setExos(copy);
  }
  function addExo() { setExos([...exos, { ...EMPTY_EXO }]); }
  function removeExo(i) { setExos(exos.filter((_, idx) => idx !== i)); }

  async function save() {
    setError('');

    if (!patientId) {
      setError('Sélectionnez un patient');
      return;
    }

    const cleanMeds = meds.filter((m) => m.medicament.trim() && m.dosage.trim() && m.duree.trim());
    const cleanExos = exos.filter((e) => e.titre.trim());

    if (cleanMeds.length === 0 && cleanExos.length === 0) {
      setError('Ajoutez au moins un médicament complet ou un exercice');
      return;
    }

    setSaving(true);
    const res = await fetch('/api/expert/ordonnances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId,
        lignes: cleanMeds,
        exercices: cleanExos,
        notes,
      }),
    });
    setSaving(false);

    if (!res.ok) {
      const err = await res.json();
      setError(err.error || 'Erreur');
      return;
    }

    router.push('/expert/ordonnances');
  }

  if (loading) {
    return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/expert/ordonnances" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <FaArrowLeft /> Retour aux ordonnances
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Nouvelle ordonnance</h1>
          <p className="text-slate-600 mt-1">Prescrivez des médicaments et/ou des exercices</p>
        </div>

        {/* Patient */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-4 shadow-sm">
          <label className="block text-xs font-medium text-slate-700 mb-2">Patient *</label>
          <select value={patientId} onChange={(e) => setPatientId(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">— Sélectionner un patient —</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>{p.prenom} {p.nom} — {p.email}</option>
            ))}
          </select>
          {patients.length === 0 && (
            <p className="mt-2 text-xs text-slate-500">Aucun patient — vous devez avoir consulté un patient au préalable.</p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-slate-200">
          <button
            onClick={() => setTab('medicaments')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
              tab === 'medicaments' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FaPills /> Médicaments ({meds.filter((m) => m.medicament).length})
          </button>
          <button
            onClick={() => setTab('exercices')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
              tab === 'exercices' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FaBrain /> Exercices ({exos.filter((e) => e.titre).length})
          </button>
        </div>

        {/* MEDICAMENTS TAB */}
        {tab === 'medicaments' && (
          <div className="space-y-3">
            {meds.map((m, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-medium text-slate-500">Médicament #{i + 1}</span>
                  {meds.length > 1 && (
                    <button onClick={() => removeMed(i)} className="p-1 text-slate-400 hover:text-rose-600">
                      <FaTrash className="text-xs" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Nom *</label>
                    <input value={m.medicament} onChange={(e) => updateMed(i, 'medicament', e.target.value)}
                      placeholder="Ex: Naloxone"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Dosage *</label>
                    <input value={m.dosage} onChange={(e) => updateMed(i, 'dosage', e.target.value)}
                      placeholder="Ex: 1 mg"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Durée *</label>
                    <input value={m.duree} onChange={(e) => updateMed(i, 'duree', e.target.value)}
                      placeholder="Ex: 7 jours"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Instructions</label>
                    <input value={m.instructions} onChange={(e) => updateMed(i, 'instructions', e.target.value)}
                      placeholder="Ex: 1 fois par jour au coucher"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={addMed}
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-600 hover:text-blue-600 py-3 rounded-xl text-sm font-medium transition">
              <FaPlus /> Ajouter un médicament
            </button>
          </div>
        )}

        {/* EXERCICES TAB */}
        {tab === 'exercices' && (
          <div className="space-y-3">
            {exos.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-sm">
                <FaBrain className="text-4xl text-slate-300 mx-auto mb-3" />
                Aucun exercice. Ajoutez-en pour compléter l&apos;ordonnance.
              </div>
            )}
            {exos.map((e, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-medium text-slate-500">Exercice #{i + 1}</span>
                  <button onClick={() => removeExo(i)} className="p-1 text-slate-400 hover:text-rose-600">
                    <FaTrash className="text-xs" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Titre *</label>
                    <input value={e.titre} onChange={(ev) => updateExo(i, 'titre', ev.target.value)}
                      placeholder="Ex: Respiration 4-7-8"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                    <textarea value={e.description} onChange={(ev) => updateExo(i, 'description', ev.target.value)} rows={3}
                      placeholder="Consignes détaillées…"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Fréquence</label>
                      <input value={e.frequence} onChange={(ev) => updateExo(i, 'frequence', ev.target.value)}
                        placeholder="Ex: 2x/jour"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Durée</label>
                      <input value={e.duree} onChange={(ev) => updateExo(i, 'duree', ev.target.value)}
                        placeholder="Ex: 5 minutes"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={addExo}
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 py-3 rounded-xl text-sm font-medium transition">
              <FaPlus /> Ajouter un exercice
            </button>
          </div>
        )}

        {/* Notes */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mt-4 shadow-sm">
          <label className="block text-xs font-medium text-slate-700 mb-2">Notes pour le patient (optionnel)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            placeholder="Conseils généraux, recommandations…"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {error && (
          <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Link href="/expert/ordonnances" className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
            Annuler
          </Link>
          <button onClick={save} disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {saving ? 'Enregistrement…' : 'Créer l\'ordonnance'}
          </button>
        </div>
      </div>
    </div>
  );
}
