'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaSmile, FaFrown, FaMeh } from 'react-icons/fa';

export default function CheckInForm({ onSuccess }) {
  const router = useRouter();
  const [form, setForm] = useState({
    humeur: 5,
    niveauEnvie: 5,
    rechute: false,
    note: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/check-ins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Erreur lors du check-in');
      return;
    }

    // Reset + refresh
    setForm({ humeur: 5, niveauEnvie: 5, rechute: false, note: '' });
    if (onSuccess) onSuccess(data.checkIn);
    router.refresh();
  };

  const getHumeurIcon = (val) => {
    if (val >= 7) return <FaSmile className="text-green-500" />;
    if (val >= 4) return <FaMeh className="text-orange-500" />;
    return <FaFrown className="text-red-500" />;
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">Check-in du jour</h2>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Humeur */}
      <div>
        <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
          <span>Comment vous sentez-vous ?</span>
          <span className="flex items-center gap-2">
            {getHumeurIcon(form.humeur)} {form.humeur}/10
          </span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={form.humeur}
          onChange={(e) => setForm({ ...form, humeur: Number(e.target.value) })}
          className="w-full accent-blue-600"
        />
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>Très mal</span>
          <span>Très bien</span>
        </div>
      </div>

      {/* Niveau d'envie */}
      <div>
        <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
          <span>Niveau d'envie de consommer</span>
          <span className="text-orange-600 font-semibold">{form.niveauEnvie}/10</span>
        </label>
        <input
          type="range"
          min="0"
          max="10"
          value={form.niveauEnvie}
          onChange={(e) => setForm({ ...form, niveauEnvie: Number(e.target.value) })}
          className="w-full accent-orange-500"
        />
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>Aucune</span>
          <span>Très forte</span>
        </div>
      </div>

      {/* Rechute */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="rechute"
          checked={form.rechute}
          onChange={(e) => setForm({ ...form, rechute: e.target.checked })}
          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="rechute" className="text-sm text-slate-700">
          J'ai eu une rechute aujourd'hui
        </label>
      </div>

      {/* Note */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Note personnelle (optionnel)
        </label>
        <textarea
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          maxLength={500}
          rows={3}
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Comment s'est passée votre journée ?"
        />
        <p className="text-xs text-slate-400 mt-1">{form.note.length}/500</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
      >
        {loading ? 'Enregistrement...' : 'Enregistrer mon check-in'}
      </button>
    </form>
  );
}