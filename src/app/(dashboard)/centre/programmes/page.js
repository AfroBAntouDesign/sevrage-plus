'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  FaPlus, FaEdit, FaTrash, FaSpinner, FaTimes, FaDoorOpen,
  FaCalendarAlt, FaMoneyBillWave, FaUsers,
} from 'react-icons/fa';

const STATUTS = [
  { value: 'publie', label: 'Publié' },
  { value: 'brouillon', label: 'Brouillon' },
  { value: 'archive', label: 'Archivé' },
];

const TYPES = [
  { value: 'residentiel', label: 'Résidentiel' },
  { value: 'ambulatoire', label: 'Ambulatoire' },
  { value: 'mixte', label: 'Mixte' },
];

const STATUT_BADGE = {
  publie: 'bg-emerald-100 text-emerald-700',
  brouillon: 'bg-slate-100 text-slate-700',
  archive: 'bg-rose-100 text-rose-700',
};

const EMPTY = {
  titre: '', description: '', dureeJours: '', capacite: '',
  prix: '', typeAccompagnement: 'residentiel', statut: 'publie',
};

export default function CentreProgrammesPage() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/centre/programmes');
    const d = await res.json();
    setProgrammes(d.programmes || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() { setForm(EMPTY); setModal('create'); }
  function openEdit(p) {
    setForm({
      titre: p.titre, description: p.description,
      dureeJours: p.dureeJours, capacite: p.capacite,
      prix: p.prix, typeAccompagnement: p.typeAccompagnement, statut: p.statut,
    });
    setModal(p);
  }

  async function save() {
    setSaving(true);
    const isEdit = modal !== 'create';
    const url = isEdit ? `/api/centre/programmes/${modal._id}` : '/api/centre/programmes';
    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        dureeJours: Number(form.dureeJours),
        capacite: Number(form.capacite),
        prix: Number(form.prix) || 0,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Erreur');
      return;
    }
    setModal(null);
    load();
  }

  async function remove(p) {
    if (!confirm(`Supprimer "${p.titre}" ?`)) return;
    await fetch(`/api/centre/programmes/${p._id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Programmes</h1>
          <p className="text-slate-600 mt-1">Vos programmes de désintoxication et leurs places</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm"
        >
          <FaPlus /> Nouveau programme
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : programmes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaDoorOpen className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Aucun programme créé.</p>
          <button onClick={openCreate} className="mt-4 text-blue-600 font-medium text-sm hover:underline">
            Créer le premier →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {programmes.map((p) => {
            const fillPct = p.capacite > 0 ? Math.round((p.placesOccupees / p.capacite) * 100) : 0;
            return (
              <div key={p._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUT_BADGE[p.statut] || ''}`}>
                    {STATUTS.find((s) => s.value === p.statut)?.label || p.statut}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(p)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <FaEdit className="text-sm" />
                    </button>
                    <button onClick={() => remove(p)} className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                      <FaTrash className="text-sm" />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-900 truncate">{p.titre}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{p.description}</p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-slate-400" />
                    <span>{p.dureeJours} jours</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaMoneyBillWave className="text-slate-400" />
                    <span>{p.prix > 0 ? `${p.prix} FCFA` : 'Gratuit'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaUsers className="text-slate-400" />
                    <span>{TYPES.find((t) => t.value === p.typeAccompagnement)?.label}</span>
                  </div>
                </div>

                <div className="mt-4 bg-slate-50 rounded-lg p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 font-medium flex items-center gap-1">
                      <FaDoorOpen /> Places
                    </span>
                    <span className="font-bold text-slate-900">
                      {p.placesDisponibles} / {p.capacite}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${fillPct >= 90 ? 'bg-rose-500' : fillPct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {p.placesOccupees} occupées · {p.placesDisponibles} libres
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">
                {modal === 'create' ? 'Nouveau programme' : 'Modifier le programme'}
              </h2>
              <button onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Titre *</label>
                <input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description *</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Durée (jours) *</label>
                  <input type="number" value={form.dureeJours} onChange={(e) => setForm({ ...form, dureeJours: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Capacité *</label>
                  <input type="number" value={form.capacite} onChange={(e) => setForm({ ...form, capacite: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Prix (FCFA)</label>
                  <input type="number" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                  <select value={form.typeAccompagnement} onChange={(e) => setForm({ ...form, typeAccompagnement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Statut</label>
                <select value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {STATUTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
              <button onClick={save} disabled={saving || !form.titre || !form.description || !form.dureeJours || !form.capacite}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50">
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
