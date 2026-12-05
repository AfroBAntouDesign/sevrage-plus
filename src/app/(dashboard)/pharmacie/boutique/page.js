'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { FaPills, FaPlus, FaTrash, FaSpinner, FaEyeSlash, FaEye } from 'react-icons/fa';

export default function PharmacieBoutiquePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/pharmacie/store');
    const data = await res.json();
    setItems(data.items || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function togglePublie(item) {
    setBusyId(item._id);
    await fetch(`/api/pharmacie/store/${item._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publie: !item.publie }),
    });
    setBusyId(null);
    load();
  }

  async function remove(item) {
    if (!confirm(`Retirer "${item.medicament?.nom}" de votre boutique ?`)) return;
    setBusyId(item._id);
    await fetch(`/api/pharmacie/store/${item._id}`, { method: 'DELETE' });
    setBusyId(null);
    load();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Ma boutique</h1>
          <p className="text-slate-600 mt-1">Médicaments que vous proposez</p>
        </div>
        <Link
          href="/pharmacie/catalogue"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm"
        >
          <FaPlus /> Ajouter un médicament
        </Link>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaPills className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Votre boutique est vide.</p>
          <Link href="/pharmacie/catalogue" className="mt-4 inline-block text-blue-600 font-medium text-sm hover:underline">
            Parcourir le catalogue →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item._id} className={`bg-white border rounded-xl p-5 shadow-sm ${!item.publie ? 'border-rose-200 opacity-75' : 'border-slate-200'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                  <FaPills className="text-blue-600" />
                </div>
                {!item.publie && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-medium">
                    {item.retireParAdmin ? 'Retiré par admin' : 'Masqué'}
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-slate-900 truncate">{item.medicament?.nom || 'Médicament supprimé'}</h3>
              <p className="text-xs text-slate-500">{item.medicament?.forme} · {item.medicament?.dosage || '—'}</p>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <span className="font-semibold text-slate-900">{item.prix} FCFA</span>
                <span className="text-xs text-slate-500">Stock: {item.stock}</span>
              </div>
              {item.retireParAdmin && item.raisonRetrait && (
                <p className="mt-2 text-xs text-rose-600">Raison : {item.raisonRetrait}</p>
              )}
              {!item.retireParAdmin && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                  <button
                    onClick={() => togglePublie(item)}
                    disabled={busyId === item._id}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {item.publie ? <><FaEyeSlash /> Masquer</> : <><FaEye /> Publier</>}
                  </button>
                  <button
                    onClick={() => remove(item)}
                    disabled={busyId === item._id}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg text-rose-600 border border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <FaTrash />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
