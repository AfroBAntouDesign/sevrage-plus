'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  FaPlus, FaSearch, FaEdit, FaTrash, FaSpinner, FaPills, FaTimes,
} from 'react-icons/fa';

const FORMES = ['comprime', 'sirop', 'injection', 'gelule', 'pommade', 'autre'];

const EMPTY = {
  nom: '', dci: '', description: '', forme: 'comprime',
  dosage: '', categorie: '', specialites: '', ordonnanceRequise: true,
};

export default function AdminRessourcesPage() {
  const [meds, setMeds] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | med object
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    const res = await fetch('/api/admin/medicaments?' + params.toString());
    const data = await res.json();
    setMeds(data.medicaments || []);
    setLoading(false);
  }, [q]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setForm(EMPTY);
    setModal('create');
  }

  function openEdit(m) {
    setForm({
      nom: m.nom || '',
      dci: m.dci || '',
      description: m.description || '',
      forme: m.forme || 'comprime',
      dosage: m.dosage || '',
      categorie: m.categorie || '',
      specialites: (m.specialites || []).join(', '),
      ordonnanceRequise: !!m.ordonnanceRequise,
    });
    setModal(m);
  }

  async function save() {
    setSaving(true);
    const payload = {
      ...form,
      specialites: form.specialites.split(',').map((s) => s.trim()).filter(Boolean),
    };
    const isEdit = modal && modal !== 'create';
    await fetch(
      isEdit ? `/api/admin/medicaments/${modal._id}` : '/api/admin/medicaments',
      {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);
    setModal(null);
    load();
  }

  async function remove(m) {
    if (!confirm(`Supprimer "${m.nom}" ? Il sera retiré de toutes les boutiques.`)) return;
    await fetch(`/api/admin/medicaments/${m._id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Catalogue de médicaments</h1>
          <p className="text-slate-600 mt-1">Catalogue global — les pharmacies y sélectionnent leurs produits</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm"
        >
          <FaPlus /> Nouveau médicament
        </button>
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher par nom, DCI, catégorie…"
          className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : meds.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaPills className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Aucun médicament dans le catalogue.</p>
          <button onClick={openCreate} className="mt-4 text-blue-600 font-medium text-sm hover:underline">
            Créer le premier →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {meds.map((m) => (
            <div key={m._id} className="bg-white  border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                  <FaPills className="text-blue-600" />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(m)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                    <FaEdit className="text-sm" />
                  </button>
                  <button onClick={() => remove(m)} className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition">
                    <FaTrash className="text-sm" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-slate-900 truncate">{m.nom}</h3>
              {m.dci && <p className="text-xs text-slate-500 truncate">{m.dci}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{m.forme}</span>
                {m.dosage && <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{m.dosage}</span>}
                {m.ordonnanceRequise && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Ordonnance</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">
                {modal === 'create' ? 'Nouveau médicament' : 'Modifier le médicament'}
              </h2>
              <button onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <FaTimes />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {[
                ['nom', 'Nom *'],
                ['dci', 'DCI'],
                ['dosage', 'Dosage'],
                ['categorie', 'Catégorie'],
                ['specialites', 'Spécialités (séparées par virgule)'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
                  <input
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full text-black px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Forme</label>
                <select
                  value={form.forme}
                  onChange={(e) => setForm({ ...form, forme: e.target.value })}
                  className="w-full px-3 py-2 text-black border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {FORMES.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full text-black  px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.ordonnanceRequise}
                  onChange={(e) => setForm({ ...form, ordonnanceRequise: e.target.checked })}
                  className=" text-black rounded"
                />
                Ordonnance requise
              </label>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
                Annuler
              </button>
              <button
                onClick={save}
                disabled={saving || !form.nom}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
