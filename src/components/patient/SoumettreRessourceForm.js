'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaPaperPlane, FaInfoCircle } from 'react-icons/fa';

export default function SoumettreRessourceForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    titre: '',
    contenu: '',
    type: 'temoignage',
    urlVideo: '',
    tags: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/ressources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    router.push('/patient/ressources/mes-soumissions');
    router.refresh();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/patient/ressources"
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          <FaArrowLeft />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Partager mon histoire
          </h1>
          <p className="text-slate-500">
            Votre témoignage sera validé par un expert avant publication
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <FaInfoCircle className="text-blue-600 mt-0.5 shrink-0" />
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">Comment ça marche ?</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Vous soumettez votre témoignage</li>
            <li>Un expert le relit et le valide</li>
            <li>S'il est approuvé, il apparaît dans le fil des ressources</li>
          </ol>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Titre de votre témoignage
          </label>
          <input
            type="text"
            required
            maxLength={200}
            value={form.titre}
            onChange={(e) => setForm({ ...form, titre: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Comment j'ai surmonté ma dépendance"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Type
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="temoignage">Témoignage</option>
            <option value="article">Article</option>
            <option value="video">Vidéo</option>
          </select>
        </div>

        {form.type === 'video' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Lien vidéo
            </label>
            <input
              type="url"
              value={form.urlVideo}
              onChange={(e) => setForm({ ...form, urlVideo: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="https://youtube.com/..."
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Votre témoignage
          </label>
          <textarea
            required
            maxLength={10000}
            rows={10}
            value={form.contenu}
            onChange={(e) => setForm({ ...form, contenu: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Racontez votre parcours, vos difficultés, vos victoires..."
          />
          <p className="text-xs text-slate-400 mt-1">{form.contenu.length}/10000</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tags (optionnel)
          </label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="sevrage, espoir, motivation (séparés par virgules)"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <FaPaperPlane />
          {loading ? 'Envoi...' : 'Soumettre pour validation'}
        </button>
      </form>
    </div>
  );
}