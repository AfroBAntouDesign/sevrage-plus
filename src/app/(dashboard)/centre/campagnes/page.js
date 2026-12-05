'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  FaPlus, FaEdit, FaTrash, FaSpinner, FaTimes, FaBullhorn,
  FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaPaperPlane, FaEye,
} from 'react-icons/fa';

const STATUT_BADGE = {
  brouillon: 'bg-slate-100 text-slate-700',
  publiee: 'bg-emerald-100 text-emerald-700',
  terminee: 'bg-rose-100 text-rose-700',
};
const STATUT_LABEL = { brouillon: 'Brouillon', publiee: 'Publiée', terminee: 'Terminée' };
const CIBLE_LABEL = {
  tous_patients: 'Tous les patients',
  patients_du_centre: 'Patients du centre',
  patients_programme: 'Patients d\'un programme',
};

const EMPTY_COMM = {
  type: 'communication', titre: '', contenu: '',
  statut: 'brouillon', dateDebut: '', dateFin: '',
  cible: 'tous_patients', programmeCible: '',
};
const EMPTY_RECRUT = {
  type: 'recrutement', titre: '', contenu: '',
  statut: 'brouillon', dateDebut: '', dateFin: '',
  programme: '', lieu: '', dateEvenement: '',
};

export default function CentreCampagnesPage() {
  const [campagnes, setCampagnes] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_COMM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [c, p] = await Promise.all([
      fetch('/api/centre/campagnes').then((r) => r.json()),
      fetch('/api/centre/programmes').then((r) => r.json()),
    ]);
    setCampagnes(c.campagnes || []);
    setProgrammes(p.programmes || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate(type) {
    setForm(type === 'recrutement' ? EMPTY_RECRUT : EMPTY_COMM);
    setModal('create');
  }
  function openEdit(c) {
    setForm({
      type: c.type, titre: c.titre, contenu: c.contenu, statut: c.statut,
      dateDebut: c.dateDebut ? c.dateDebut.slice(0, 10) : '',
      dateFin: c.dateFin ? c.dateFin.slice(0, 10) : '',
      cible: c.cible || 'tous_patients',
      programmeCible: c.programmeCible?._id || '',
      programme: c.programme?._id || '',
      lieu: c.lieu || '',
      dateEvenement: c.dateEvenement ? c.dateEvenement.slice(0, 10) : '',
    });
    setModal(c);
  }

  async function save() {
    setSaving(true);
    const isEdit = modal !== 'create';
    const payload = {
      ...form,
      dateDebut: form.dateDebut || null,
      dateFin: form.dateFin || null,
      programmeCible: form.programmeCible || null,
      programme: form.programme || null,
      dateEvenement: form.dateEvenement || null,
    };
    const res = await fetch(
      isEdit ? `/api/centre/campagnes/${modal._id}` : '/api/centre/campagnes',
      {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Erreur');
      return;
    }
    setModal(null);
    load();
  }

  async function publish(c) {
    if (!confirm(`Publier "${c.titre}" ? Les patients ciblés recevront une notification.`)) return;
    await fetch(`/api/centre/campagnes/${c._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut: 'publiee' }),
    });
    load();
  }

  async function remove(c) {
    if (!confirm(`Supprimer "${c.titre}" ?`)) return;
    await fetch(`/api/centre/campagnes/${c._id}`, { method: 'DELETE' });
    load();
  }

  const communications = campagnes.filter((c) => c.type === 'communication');
  const recrutements = campagnes.filter((c) => c.type === 'recrutement');

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Campagnes</h1>
          <p className="text-slate-600 mt-1">Communications et événements de recrutement</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openCreate('communication')}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm">
            <FaBullhorn /> Communication
          </button>
          <button onClick={() => openCreate('recrutement')}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm">
            <FaCalendarAlt /> Recrutement
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : (
        <div className="space-y-8">
          {/* COMMUNICATIONS */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <FaBullhorn className="text-blue-500" /> Communications ({communications.length})
            </h2>
            {communications.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
                Aucune communication.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {communications.map((c) => (
                  <CampagneCard key={c._id} c={c} onEdit={openEdit} onDelete={remove} onPublish={publish} />
                ))}
              </div>
            )}
          </section>

          {/* RECRUTEMENT */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <FaCalendarAlt className="text-emerald-500" /> Recrutement ({recrutements.length})
            </h2>
            {recrutements.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
                Aucun événement de recrutement.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recrutements.map((c) => (
                  <CampagneCard key={c._id} c={c} onEdit={openEdit} onDelete={remove} onPublish={publish} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">
                {modal === 'create'
                  ? form.type === 'communication' ? 'Nouvelle communication' : 'Nouvel événement'
                  : 'Modifier la campagne'}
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Contenu *</label>
                <textarea value={form.contenu} onChange={(e) => setForm({ ...form, contenu: e.target.value })} rows={4}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              {form.type === 'communication' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Cible</label>
                    <select value={form.cible} onChange={(e) => setForm({ ...form, cible: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="tous_patients">Tous les patients</option>
                      <option value="patients_du_centre">Patients de mon centre</option>
                      <option value="patients_programme">Patients d&apos;un programme</option>
                    </select>
                  </div>
                  {form.cible === 'patients_programme' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Programme</label>
                      <select value={form.programmeCible} onChange={(e) => setForm({ ...form, programmeCible: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">— Choisir —</option>
                        {programmes.map((p) => <option key={p._id} value={p._id}>{p.titre}</option>)}
                      </select>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Programme concerné</label>
                    <select value={form.programme} onChange={(e) => setForm({ ...form, programme: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">— Aucun —</option>
                      {programmes.map((p) => <option key={p._id} value={p._id}>{p.titre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Lieu</label>
                    <input value={form.lieu} onChange={(e) => setForm({ ...form, lieu: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Date de l&apos;événement</label>
                    <input type="date" value={form.dateEvenement} onChange={(e) => setForm({ ...form, dateEvenement: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Début</label>
                  <input type="date" value={form.dateDebut} onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fin</label>
                  <input type="date" value={form.dateFin} onChange={(e) => setForm({ ...form, dateFin: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Statut</label>
                <select value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="brouillon">Brouillon</option>
                  <option value="publiee">Publiée</option>
                  <option value="terminee">Terminée</option>
                </select>
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
              <button onClick={save} disabled={saving || !form.titre || !form.contenu}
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

function CampagneCard({ c, onEdit, onDelete, onPublish }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUT_BADGE[c.statut]}`}>
          {STATUT_LABEL[c.statut]}
        </span>
        <div className="flex gap-1">
          <button onClick={() => onEdit(c)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
            <FaEdit className="text-sm" />
          </button>
          <button onClick={() => onDelete(c)} className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
            <FaTrash className="text-sm" />
          </button>
        </div>
      </div>
      <h3 className="font-semibold text-slate-900 truncate">{c.titre}</h3>
      <p className="text-xs text-slate-600 mt-1 line-clamp-3">{c.contenu}</p>

      {c.type === 'communication' && (
        <div className="mt-3 text-xs text-slate-600 flex items-center gap-2">
          <FaUsers className="text-slate-400" />
          <span>{CIBLE_LABEL[c.cible]}</span>
          {c.cible === 'patients_programme' && c.programmeCible && (
            <span className="text-slate-500">· {c.programmeCible.titre}</span>
          )}
        </div>
      )}

      {c.type === 'recrutement' && (
        <div className="mt-3 space-y-1 text-xs text-slate-600">
          {c.lieu && <div className="flex items-center gap-2"><FaMapMarkerAlt className="text-slate-400" />{c.lieu}</div>}
          {c.dateEvenement && <div className="flex items-center gap-2"><FaCalendarAlt className="text-slate-400" />{new Date(c.dateEvenement).toLocaleDateString('fr-FR')}</div>}
          {c.programme && <div className="flex items-center gap-2"><FaBullhorn className="text-slate-400" />{c.programme.titre}</div>}
        </div>
      )}

      {c.statut === 'publiee' && c.type === 'communication' && c.destinataires > 0 && (
        <p className="mt-3 text-xs text-emerald-600 font-medium flex items-center gap-1.5">
          <FaPaperPlane className="text-[10px]" /> Envoyée à {c.destinataires} patient(s)
        </p>
      )}

      {c.statut === 'brouillon' && (
        <button onClick={() => onPublish(c)}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-medium">
          <FaPaperPlane /> Publier
        </button>
      )}
    </div>
  );
}
