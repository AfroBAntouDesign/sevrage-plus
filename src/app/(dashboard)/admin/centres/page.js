'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaPills, FaEnvelope, FaChevronRight, FaSpinner, FaExclamationTriangle } from 'react-icons/fa';

export default function AdminCentresPage() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/users?role=pharmacie').then((r) => r.json()),
      fetch('/api/admin/users?role=centre').then((r) => r.json()),
    ]).then(([p, c]) => {
      setPharmacies([...(p.users || []), ...(c.users || [])]);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const pharmaciesOnly = pharmacies.filter((u) => u.role === 'pharmacie');
  const centresOnly = pharmacies.filter((u) => u.role === 'centre');

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Établissements</h1>
        <p className="text-slate-600 mt-1">Pharmacies et centres de désintoxication</p>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : (
        <div className="space-y-8">
          {/* PHARMACIES */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <FaPills className="text-rose-500" /> Pharmacies ({pharmaciesOnly.length})
            </h2>
            {pharmaciesOnly.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
                Aucune pharmacie enregistrée.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pharmaciesOnly.map((p) => (
                  <Link
                    key={p._id}
                    href={`/admin/pharmacies/${p._id}`}
                    className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-rose-300 transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-rose-100 to-rose-50 flex items-center justify-center">
                        <FaPills className="text-rose-600 text-lg" />
                      </div>
                      {p.actif ? (
                        <span className="text-xs text-emerald-600 font-medium">● Actif</span>
                      ) : (
                        <span className="text-xs text-rose-600 font-medium">● Inactif</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 truncate">{p.nom}</h3>
                    <p className="text-sm text-slate-500 truncate">{p.prenom || 'Pharmacie'}</p>
                    <div className="mt-3 text-xs text-slate-600 flex items-center gap-2">
                      <FaEnvelope className="text-slate-400 shrink-0" />
                      <span className="truncate">{p.email}</span>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-rose-600 font-medium">
                      <span>Gérer la boutique</span>
                      <FaChevronRight className="group-hover:translate-x-1 transition" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* CENTRES */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <FaExclamationTriangle className="text-emerald-500" /> Centres de désintoxication ({centresOnly.length})
            </h2>
            {centresOnly.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-6">
                Aucun centre enregistré.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {centresOnly.map((c) => (
                  <Link
                    key={c._id}
                    href={`/admin/users/${c._id}`}
                    className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
                        <FaExclamationTriangle className="text-emerald-600 text-lg" />
                      </div>
                      {c.actif ? (
                        <span className="text-xs text-emerald-600 font-medium">● Actif</span>
                      ) : (
                        <span className="text-xs text-rose-600 font-medium">● Inactif</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 truncate">{c.nom}</h3>
                    <p className="text-sm text-slate-500 truncate">{c.prenom || 'Centre'}</p>
                    <div className="mt-3 text-xs text-slate-600 flex items-center gap-2">
                      <FaEnvelope className="text-slate-400 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-600 font-medium">
                      <span>Voir le profil</span>
                      <FaChevronRight className="group-hover:translate-x-1 transition" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
