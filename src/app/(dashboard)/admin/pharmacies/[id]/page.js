'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  FaArrowLeft, FaSpinner, FaPills, FaBan, FaUndo, FaPaperPlane,
  FaExclamationTriangle, FaTimes, FaCheck,
} from 'react-icons/fa';

export default function AdminPharmaciePage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [warnModal, setWarnModal] = useState(false);
  const [warnForm, setWarnForm] = useState({ titre: '', message: '' });
  const [warnSending, setWarnSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/pharmacies/${id}/store`);
    const d = await res.json();
    setData(d);
    setLoading(false);
  }, [id]);

  useEffect(() => { if (id) load(); }, [id, load]);

  async function retire(item, raison) {
    if (!confirm(`Retirer "${item.medicament?.nom}" de la boutique ?`)) return;
    setBusyId(item._id);
    await fetch(`/api/admin/store-items/${item._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'retirer', raison, envoyerNotification: true }),
    });
    setBusyId(null);
    load();
  }

  async function restaurer(item) {
    setBusyId(item._id);
    await fetch(`/api/admin/store-items/${item._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restaurer' }),
    });
    setBusyId(null);
    load();
  }

  async function sendWarning() {
    if (!warnForm.titre || !warnForm.message) return;
    setWarnSending(true);
    await fetch('/api/admin/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinataire: id,
        titre: warnForm.titre,
        message: warnForm.message,
        type: 'avertissement',
      }),
    });
    setWarnSending(false);
    setWarnModal(false);
    setWarnForm({ titre: '', message: '' });
    alert('Avertissement envoyé.');
  }

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!data || !data.pharmacie) return <div className="p-8 text-rose-600">Pharmacie introuvable.</div>;

  const { pharmacie, items } = data;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <button onClick={() => router.push('/admin/centres')} className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <FaArrowLeft /> Retour
      </button>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-100 to-rose-50 flex items-center justify-center">
              <FaPills className="text-rose-600 text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{pharmacie.nom}</h1>
              <p className="text-sm text-slate-600">{pharmacie.email}</p>
              {!pharmacie.actif && (
                <span className="inline-block mt-1 text-xs text-rose-600 font-medium">● Compte inactif</span>
              )}
            </div>
          </div>
          <button
            onClick={() => setWarnModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg shadow-sm"
          >
            <FaExclamationTriangle /> Envoyer un avertissement
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Boutique ({items.length} médicaments)</h2>
        </div>
        {items.length === 0 ? (
          <p className="p-8 text-sm text-slate-500 text-center">Cette pharmacie n'a aucun médicament dans sa boutique.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item._id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-slate-900">{item.medicament?.nom || 'Médicament supprimé'}</p>
                    {!item.publie && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-medium">
                        Retiré
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {item.medicament?.forme} · {item.medicament?.dosage || '—'} ·{' '}
                    <span className="font-medium text-slate-700">{item.prix} FCFA</span> · Stock: {item.stock}
                  </p>
                  {item.retireParAdmin && item.raisonRetrait && (
                    <p className="text-xs text-rose-600 mt-1">Raison : {item.raisonRetrait}</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  {item.publie ? (
                    <button
                      onClick={() => {
                        const raison = prompt('Raison du retrait ?');
                        if (raison !== null) retire(item, raison);
                      }}
                      disabled={busyId === item._id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg text-rose-600 border border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <FaBan /> Retirer
                    </button>
                  ) : (
                    <button
                      onClick={() => restaurer(item)}
                      disabled={busyId === item._id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg text-emerald-600 border border-emerald-200 hover:bg-emerald-50 disabled:opacity-50"
                    >
                      <FaUndo /> Restaurer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Warning modal */}
      {warnModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Envoyer un avertissement</h2>
              <button onClick={() => setWarnModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <FaTimes />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Titre</label>
                <input
                  value={warnForm.titre}
                  onChange={(e) => setWarnForm({ ...warnForm, titre: e.target.value })}
                  placeholder="Ex: Stock non conforme"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  value={warnForm.message}
                  onChange={(e) => setWarnForm({ ...warnForm, message: e.target.value })}
                  rows={4}
                  placeholder="Décrivez le problème…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setWarnModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
                Annuler
              </button>
              <button
                onClick={sendWarning}
                disabled={warnSending || !warnForm.titre || !warnForm.message}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {warnSending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                Envoyer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
