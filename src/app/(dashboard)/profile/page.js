'use client';

import { useEffect, useState, useRef } from 'react';
import {
  FaSpinner, FaUser, FaCamera, FaSave, FaEnvelope, FaPhone,
  FaMapMarkerAlt, FaTrash,
} from 'react-icons/fa';

const MAX_SIZE = 2 * 1024 * 1024; // 500 KB

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '', adresse: '', role: '', avatar: '',
  });
  const fileRef = useRef(null);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setForm({
            nom: d.user.nom || '',
            prenom: d.user.prenom || '',
            email: d.user.email || '',
            telephone: d.user.telephone || '',
            adresse: d.user.adresse || '',
            role: d.user.role || '',
            avatar: d.user.avatar || '',
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function pickImage() {
    fileRef.current?.click();
  }

  function onFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Le fichier doit être une image');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('Image trop volumineuse (max 500 KB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, avatar: reader.result }));
    reader.readAsDataURL(file);
  }

  function clearAvatar() {
    setForm((f) => ({ ...f, avatar: '' }));
  }

  async function save() {
    setSaving(true);
    setError('');
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nom: form.nom,
        prenom: form.prenom,
        telephone: form.telephone,
        adresse: form.adresse,
        avatar: form.avatar,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const err = await res.json();
      setError(err.error || 'Erreur');
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (loading) {
    return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  }

  const initials = `${form.prenom?.[0] || ''}${form.nom?.[0] || ''}`.toUpperCase() || '?';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Mon profil</h1>
          <p className="text-slate-600 mt-1">Gérez vos informations personnelles</p>
        </div>

        {/* Avatar */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-4">
          <div className="flex items-center gap-6">
            <div className="relative">
              {form.avatar ? (
                <img
                  src={form.avatar}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-2xl font-bold shadow-md">
                  {initials}
                </div>
              )}
              <button
                type="button"
                onClick={pickImage}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-300 transition"
                title="Changer la photo"
              >
                <FaCamera className="text-xs" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={onFileChange}
                className="hidden"
              />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-slate-900">
                {form.prenom} {form.nom}
              </p>
              <p className="text-sm text-slate-500 capitalize">{form.role}</p>
              {form.avatar && (
                <button
                  type="button"
                  onClick={clearAvatar}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700"
                >
                  <FaTrash className="text-[10px]" /> Supprimer la photo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Infos */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaUser className="text-blue-500" /> Informations personnelles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Prénom</label>
              <input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nom</label>
              <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                <FaEnvelope className="text-slate-400 text-xs" /> Email (non modifiable)
              </label>
              <input value={form.email} disabled
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                <FaPhone className="text-slate-400 text-xs" /> Téléphone
              </label>
              <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                placeholder="+237 6 XX XX XX XX"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-slate-400 text-xs" /> Adresse
              </label>
              <input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                placeholder="Ville, quartier…"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          {saved && (
            <span className="text-sm text-emerald-600 font-medium">✅ Profil enregistré</span>
          )}
          <button onClick={save} disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
}
