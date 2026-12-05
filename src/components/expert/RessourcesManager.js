'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaEye } from 'react-icons/fa';

const EMPTY_FORM = {
  titre: '',
  contenu: '',
  type: 'article',
  urlVideo: '',
  tags: '',
  statut: 'publie',
};

const STATUT_LABELS = {
  brouillon: { label: 'Brouillon', color: 'bg-slate-100 text-slate-700' },
  publie: { label: 'Publié', color: 'bg-green-100 text-green-700' },
  archive: { label: 'Archivé', color: 'bg-red-100 text-red-700' },
};

export default function RessourcesManager({ initialRessources }) {
  const router = useRouter();
  const [ressources, setRessources] = useState(initialRessources);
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

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      titre: r.titre,
      contenu: r.contenu,
      type: r.type,
      urlVideo: r.urlVideo || '',
      tags: (r.tags || []).join(', '),
      statut: r.statut,
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');

    const payload = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    };

    const url = editing ? `/api/ressources/${editing._id}` : '/api/ressources';
    const method = editing ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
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

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette ressource ?')) return;
    const res = await fetch(`/api/ressources/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setRessources((prev) => prev.filter((r) => r._id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes ressources</h1>
          <p className="text-slate-500">Articles, vidéos et témoignages publiés</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <FaPlus /> Nouvelle ressource
        </button>
      </div>

      {ressources.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 mb-4">Aucune ressource publiée</p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Créer ma première ressource
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {ressources.map((r) => {
            const statut = STATUT_LABELS[r.statut] || STATUT_LABELS.publie;
            return (
              <div key={r._id} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                        {statut.label}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        {r.type}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <FaEye /> {r.vues} vues
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900">{r.titre}</h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                      {r.contenu.substring(0, 200)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(r)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-blue-600"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(r._id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-600"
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {editing ? 'Modifier' : 'Nouvelle ressource'}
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
              <input
                type="text"
                placeholder="Titre"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Contenu..."
                value={form.contenu}
                onChange={(e) => setForm({ ...form, contenu: e.target.value })}
                rows={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="article">Article</option>
                  <option value="video">Vidéo</option>
                  <option value="temoignage">Témoignage</option>
                </select>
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
              {form.type === 'video' && (
                <input
                  type="url"
                  placeholder="URL de la vidéo (YouTube, etc.)"
                  value={form.urlVideo}
                  onChange={(e) => setForm({ ...form, urlVideo: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              )}
              <input
                type="text"
                placeholder="Tags séparés par virgules (optionnel)"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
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