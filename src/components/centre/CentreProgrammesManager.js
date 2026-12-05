'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaTimes,
} from 'react-icons/fa';

const STATUT_LABELS = {
  brouillon: { label: 'Brouillon', color: 'bg-slate-100 text-slate-700' },
  publie: { label: 'Publié', color: 'bg-green-100 text-green-700' },
  archive: { label: 'Archivé', color: 'bg-red-100 text-red-700' },
};

const TYPE_LABELS = {
  residentiel: 'Résidentiel',
  ambulatoire: 'Ambulatoire',
  mixte: 'Mixte',
};

const EMPTY_FORM = {
  titre: '',
  description: '',
  dureeJours: 30,
  capacite: 10,
  prix: 0,
  typeAccompagnement: 'residentiel',
  statut: 'publie',
};

export default function CentreProgrammesManager({ initialProgrammes }) {
  const router = useRouter();
  const [programmes, setProgrammes] = useState(initialProgrammes);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      titre: p.titre,
      description: p.description,
      dureeJours: p.dureeJours,
      capacite: p.capacite,
      prix: p.prix,
      typeAccompagnement: p.typeAccompagnement,
      statut: p.statut,
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');

    const url = editing ? `/api/programmes/${editing._id}` : '/api/programmes';
    const method = editing ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    setShowModal(false);
    router.refresh();

    if (editing) {
      setProgrammes((prev) =>
        prev.map((p) => (p._id === editing._id ? { ...p, ...form } : p))
      );
    } else {
      setProgrammes((prev) => [{ ...data.programme, _id: data.programme._id.toString() }, ...prev]);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce programme ?')) return;

    const res = await fetch(`/api/programmes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProgrammes((prev) => prev.filter((p) => p._id !== id));
      router.refresh();
    }
  };

  const toggleStatut = async (p) => {
    const newStatut = p.statut === 'publie' ? 'brouillon' : 'publie';
    const res = await fetch(`/api/programmes/${p._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut: newStatut }),
    });
    if (res.ok) {
      setProgrammes((prev) =>
        prev.map((x) => (x._id === p._id ? { ...x, statut: newStatut } : x))
      );
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes programmes</h1>
          <p className="text-slate-500">Gérez vos programmes d'admission</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <FaPlus /> Nouveau programme
        </button>
      </div>

      {programmes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 mb-4">Aucun programme créé</p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Créer mon premier programme
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {programmes.map((p) => {
            const statut = STATUT_LABELS[p.statut] || STATUT_LABELS.brouillon;
            return (
              <div key={p._id} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                        {statut.label}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        {TYPE_LABELS[p.typeAccompagnement]}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900">{p.titre}</h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                      {p.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      {p.dureeJours} jours · {p.capacite} places ·{' '}
                      {p.prix > 0 ? `${p.prix.toLocaleString('fr-FR')} FCFA` : 'Gratuit'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleStatut(p)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                      title={p.statut === 'publie' ? 'Dépublier' : 'Publier'}
                    >
                      {p.statut === 'publie' ? <FaEyeSlash /> : <FaEye />}
                    </button>
                    <button
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-blue-600"
                      title="Modifier"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                      title="Supprimer"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal créer/éditer */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {editing ? 'Modifier le programme' : 'Nouveau programme'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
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
                <label className="block text-sm font-medium text-slate-700 mb-1">Titre</label>
                <input
                  type="text"
                  value={form.titre}
                  onChange={(e) => setForm({ ...form, titre: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Programme de 30 jours"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  maxLength={2000}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Durée (jours)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.dureeJours}
                    onChange={(e) => setForm({ ...form, dureeJours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Capacité</label>
                  <input
                    type="number"
                    min={1}
                    value={form.capacite}
                    onChange={(e) => setForm({ ...form, capacite: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prix (FCFA)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.prix}
                    onChange={(e) => setForm({ ...form, prix: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <select
                    value={form.typeAccompagnement}
                    onChange={(e) => setForm({ ...form, typeAccompagnement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="residentiel">Résidentiel</option>
                    <option value="ambulatoire">Ambulatoire</option>
                    <option value="mixte">Mixte</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Statut</label>
                <select
                  value={form.statut}
                  onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="brouillon">Brouillon</option>
                  <option value="publie">Publié</option>
                  <option value="archive">Archivé</option>
                </select>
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
                disabled={loading}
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