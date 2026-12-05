'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { FaSearch, FaToggleOn, FaToggleOff, FaSpinner, FaChevronRight } from 'react-icons/fa';

const ROLE_OPTIONS = [
  { value: '', label: 'Tous les rôles' },
  { value: 'patient', label: 'Patients' },
  { value: 'expert', label: 'Experts' },
  { value: 'centre', label: 'Centres' },
  { value: 'pharmacie', label: 'Pharmacies' },
  { value: 'admin', label: 'Admins' },
];

const ROLE_BADGE = {
  patient: 'bg-emerald-100 text-emerald-700',
  expert: 'bg-indigo-100 text-indigo-700',
  centre: 'bg-amber-100 text-amber-700',
  pharmacie: 'bg-rose-100 text-rose-700',
  admin: 'bg-slate-200 text-slate-700',
};

const ROLE_LABEL = {
  patient: 'Patient', expert: 'Expert', centre: 'Centre',
  pharmacie: 'Pharmacie', admin: 'Admin',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (role) params.set('role', role);
    if (q) params.set('q', q);
    const res = await fetch('/api/admin/users?' + params.toString());
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }, [role, q]);

  useEffect(() => { load(); }, [load]);

  async function toggleActif(e, user) {
    e.preventDefault();
    e.stopPropagation();
    setBusyId(user._id);
    await fetch(`/api/admin/users/${user._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actif: !user.actif }),
    });
    setBusyId(null);
    load();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Utilisateurs</h1>
        <p className="text-slate-600 mt-1">Gérez tous les comptes de la plateforme</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher par email ou nom…"
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {ROLE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          Aucun utilisateur trouvé.
        </div>
      ) : (
        <>
          {/* DESKTOP — table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs uppercase text-slate-500">
                  <th className="px-4 py-3 font-medium">Utilisateur</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Rôle</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr
                    key={u._id}
                    className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => (window.location.href = `/admin/users/${u._id}`)}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">{u.prenom} {u.nom}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_BADGE[u.role] || ''}`}>
                        {ROLE_LABEL[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.actif ? (
                        <span className="text-xs text-emerald-600 font-medium">● Actif</span>
                      ) : (
                        <span className="text-xs text-rose-600 font-medium">● Inactif</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => toggleActif(e, u)}
                        disabled={busyId === u._id}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition ${
                          u.actif
                            ? 'text-rose-600 hover:bg-rose-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        } disabled:opacity-50`}
                      >
                        {u.actif ? <FaToggleOn /> : <FaToggleOff />}
                        {u.actif ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE — cards */}
          <div className="md:hidden space-y-3">
            {users.map((u) => (
              <Link
                key={u._id}
                href={`/admin/users/${u._id}`}
                className="block bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 truncate">{u.prenom} {u.nom}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_BADGE[u.role] || ''}`}>
                        {ROLE_LABEL[u.role] || u.role}
                      </span>
                      {u.actif ? (
                        <span className="text-xs text-emerald-600 font-medium">● Actif</span>
                      ) : (
                        <span className="text-xs text-rose-600 font-medium">● Inactif</span>
                      )}
                    </div>
                  </div>
                  <FaChevronRight className="text-slate-400 mt-1 shrink-0" />
                </div>
                <button
                  onClick={(e) => toggleActif(e, u)}
                  disabled={busyId === u._id}
                  className={`mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition ${
                    u.actif
                      ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                      : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                  } disabled:opacity-50`}
                >
                  {u.actif ? <FaToggleOn /> : <FaToggleOff />}
                  {u.actif ? 'Désactiver' : 'Activer'}
                </button>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
