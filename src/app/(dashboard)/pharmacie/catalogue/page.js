'use client';

import { useEffect, useState, useCallback } from 'react';
import { FaSearch, FaPlus, FaSpinner, FaCheck, FaTimes } from 'react-icons/fa';

export default function PharmacieCataloguePage() {
  const [catalogue, setCatalogue] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ prix: '', stock: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/pharmacie/catalogue');
    const data = await res.json();
    setCatalogue(data.catalogue || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function add() {
    if (!form.prix) return;
    setSaving(true);
    const res = await fetch('/api/pharmacie/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        medicament: modal._id,
        prix: Number(form.prix),
        stock: Number(form.stock) || 0,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setModal(null);
      setForm({ prix: '', stock: '' });
      load();
    } else {
      const err = await res.json();
      alert(err.error || 'Erreur');
    }
  }

  const filtered = catalogue.filter((m) =>
    !q || m.nom.toLowerCase().includes(q.toLowerCase()) || (m.dci || '').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Catalogue</h1>
        <p className="text-slate-600 mt-1">Sélectionnez les médicaments à ajouter à votre boutique</p>
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher…"
          className="w-full text-black pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-600">
          Aucun médicament disponible.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const inStore = !!m.storeItem;
            return (
              <div key={m._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-slate-900 truncate">{m.nom}</h3>
                {m.dci && <p className="text-xs text-slate-500 truncate">{m.dci}</p>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{m.forme}</span>
                  {m.dosage && <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{m.dosage}</span>}
                </div>
                <div className="mt-4">
                  {inStore ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                      <FaCheck /> Dans votre boutique
                    </div>
                  ) : (
                    <button
                      onClick={() => { setModal(m); setForm({ prix: '', stock: '' }); }}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium"
                    >
                      <FaPlus /> Ajouter
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Ajouter : {modal.nom}</h2>
              <button onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Prix (FCFA) *</label>
                <input
                  type="number"
                  value={form.prix}
                  onChange={(e) => setForm({ ...form, prix: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
              <button
                onClick={add}
                disabled={saving || !form.prix}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {saving ? 'Ajout…' : 'Ajouter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
