import { Suspense } from 'react';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import Link from 'next/link';
import {
  FaUsers, FaCalendarAlt, FaFileMedical, FaMoneyBillWave, FaArrowRight,
} from 'react-icons/fa';

async function ExpertContent() {
  const session = await auth();
  await dbConnect();

  const allConsultations = await Consultation.find({ expert: session.user.id })
    .populate('patient', 'nom prenom')
    .sort({ dateHeure: -1 })
    .lean();

  const patientsUniques = new Set(
    allConsultations.map((c) => c.patient?._id?.toString()).filter(Boolean)
  );
  const aVenir = allConsultations.filter(
    (c) => new Date(c.dateHeure) > new Date() && ['demandee', 'confirmee'].includes(c.statut)
  );
  const enAttente = allConsultations.filter((c) => c.statut === 'demandee');

  const stats = [
    { label: 'Patients suivis', value: patientsUniques.size.toString(), icon: FaUsers, color: 'text-blue-500' },
    { label: 'Consultations à venir', value: aVenir.length.toString(), icon: FaCalendarAlt, color: 'text-green-500' },
    { label: 'Demandes en attente', value: enAttente.length.toString(), icon: FaFileMedical, color: 'text-orange-500' },
    { label: 'Revenus du mois', value: '0 FCFA', icon: FaMoneyBillWave, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tableau de bord Expert</h1>
          <p className="text-slate-500">
            Bienvenue {session?.user?.prenom || session?.user?.nom}
          </p>
        </div>
        <Link
          href="/expert/consultations"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          Voir les consultations <FaArrowRight />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-xl p-5 border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{s.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
                </div>
                <Icon className={`text-3xl ${s.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {enAttente.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            Demandes en attente ({enAttente.length})
          </h2>
          <ul className="space-y-3">
            {enAttente.slice(0, 5).map((c) => (
              <li key={c._id.toString()} className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {c.patient?.prenom} {c.patient?.nom}
                  </p>
                  <p className="text-xs text-slate-500">{c.motif}</p>
                </div>
                <Link
                  href="/expert/consultations"
                  className="text-sm text-blue-600 hover:underline font-medium"
                >
                  Traiter
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function ExpertDashboard() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <ExpertContent />
    </Suspense>
  );
}