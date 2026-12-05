'use client';

import { useEffect, useState } from 'react';
import {
  FaCog, FaSave, FaSpinner, FaEnvelope, FaGlobe, FaUserShield, FaBell,
} from 'react-icons/fa';

export default function AdminParametresPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    nomPlateforme: 'SEVRAGE +',
    emailContact: 'contact@sevrageplus.cm',
    telephoneSupport: '+237 6 XX XX XX XX',
    maintenanceMode: false,
    emailNotifications: true,
    maxPatientsParExpert: 20,
    dureeSevrageMin: 7,
    dureeSevrageMax: 90,
  });

  useEffect(() => {
    // Settings are static in this demo — no backend store yet
    setLoading(false);
  }, []);

  async function save() {
    setSaving(true);
    // Simulate save
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (loading) {
    return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-2">
          <FaCog className="text-slate-400" /> Paramètres
        </h1>
        <p className="text-slate-600 mt-1">Configuration de la plateforme</p>
      </div>

      <div className="space-y-6 max-w-3xl">
        {/* Général */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaGlobe className="text-blue-500" /> Général
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nom de la plateforme</label>
              <input value={form.nomPlateforme} onChange={(e) => setForm({ ...form, nomPlateforme: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaEnvelope className="text-emerald-500" /> Contact
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email de contact</label>
              <input value={form.emailContact} onChange={(e) => setForm({ ...form, emailContact: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone support</label>
              <input value={form.telephoneSupport} onChange={(e) => setForm({ ...form, telephoneSupport: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </section>

        {/* Limites */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaUserShield className="text-indigo-500" /> Limites & règles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Patients max / expert</label>
              <input type="number" value={form.maxPatientsParExpert} onChange={(e) => setForm({ ...form, maxPatientsParExpert: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Durée sevrage min (jours)</label>
              <input type="number" value={form.dureeSevrageMin} onChange={(e) => setForm({ ...form, dureeSevrageMin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Durée sevrage max (jours)</label>
              <input type="number" value={form.dureeSevrageMax} onChange={(e) => setForm({ ...form, dureeSevrageMax: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FaBell className="text-amber-500" /> Notifications
          </h2>
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-700">Activer les notifications par email</span>
              <input type="checkbox" checked={form.emailNotifications} onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
                className="w-4 h-4 rounded" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-700">Mode maintenance (site fermé aux visiteurs)</span>
              <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
                className="w-4 h-4 rounded" />
            </label>
          </div>
        </section>

        {/* Save */}
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-sm text-emerald-600 font-medium">✅ Paramètres enregistrés</span>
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
