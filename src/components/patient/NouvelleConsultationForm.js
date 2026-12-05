'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaUserMd, FaCalendarAlt, FaVideo } from 'react-icons/fa';

export default function NouvelleConsultationForm() {
  const router = useRouter();
  const [experts, setExperts] = useState([]);
  const [form, setForm] = useState({
    expertId: '',
    dateHeure: '',
    type: 'video',
    motif: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingExperts, setLoadingExperts] = useState(true);

  useEffect(() => {
    fetch('/api/experts')
      .then((r) => r.json())
      .then((data) => {
        setExperts(data.experts || []);
        setLoadingExperts(false);
      })
      .catch(() => setLoadingExperts(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/consultations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur');
      return;
    }

    router.push('/patient/consultations');
    router.refresh();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/patient/consultations"
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          <FaArrowLeft />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nouvelle consultation</h1>
          <p className="text-slate-500">Réservez un rendez-vous avec un expert</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Expert */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FaUserMd className="inline mr-2" /> Choisir un expert
          </label>
          {loadingExperts ? (
            <p className="text-sm text-slate-500">Chargement des experts...</p>
          ) : experts.length === 0 ? (
            <p className="text-sm text-red-600">
              Aucun expert disponible. Veuillez réessayer plus tard.
            </p>
          ) : (
            <select
              required
              value={form.expertId}
              onChange={(e) => setForm({ ...form, expertId: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— Sélectionner un expert —</option>
              {experts.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  Dr. {ex.prenom} {ex.nom} ({ex.email})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Date/heure */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FaCalendarAlt className="inline mr-2" /> Date et heure
          </label>
          <input
            type="datetime-local"
            required
            value={form.dateHeure}
            onChange={(e) => setForm({ ...form, dateHeure: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FaVideo className="inline mr-2" /> Type de consultation
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="video">Vidéo</option>
            <option value="chat">Chat</option>
            <option value="presentiel">Présentiel</option>
          </select>
        </div>

        {/* Motif */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Motif de la consultation
          </label>
          <textarea
            required
            maxLength={500}
            rows={4}
            value={form.motif}
            onChange={(e) => setForm({ ...form, motif: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Décrivez brièvement ce que vous souhaitez aborder..."
          />
          <p className="text-xs text-slate-400 mt-1">{form.motif.length}/500</p>
        </div>

        <button
          type="submit"
          disabled={loading || experts.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Envoi...' : 'Envoyer la demande'}
        </button>
      </form>
    </div>
  );
}