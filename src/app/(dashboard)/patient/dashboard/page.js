import { Suspense } from 'react';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import CheckIn from '@/models/CheckIn';
import Link from 'next/link';
import { FaCalendarCheck, FaSmile, FaFire, FaFileMedical, FaArrowRight } from 'react-icons/fa';

async function PatientContent() {
  const session = await auth();
  await dbConnect();

  const checkIns = await CheckIn.find({ patient: session.user.id })
    .sort({ date: -1 })
    .limit(30)
    .lean();

  const humeurMoyenne = checkIns.length
    ? (checkIns.reduce((s, c) => s + c.humeur, 0) / checkIns.length).toFixed(1)
    : '—';

  // Jours consécutifs sans rechute
  let streak = 0;
  for (const c of checkIns) {
    if (c.rechute) break;
    streak++;
  }

  const stats = [
    { label: 'Jours sans rechute', value: streak.toString(), icon: FaFire, color: 'text-orange-500' },
    { label: 'Check-ins ce mois', value: checkIns.length.toString(), icon: FaCalendarCheck, color: 'text-blue-500' },
    { label: 'Humeur moyenne', value: `${humeurMoyenne}/10`, icon: FaSmile, color: 'text-green-500' },
    { label: 'Consultations', value: '0', icon: FaFileMedical, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
          <p className="text-slate-500">Voici un résumé de votre progression</p>
        </div>
        <Link
          href="/patient/check-ins"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          Faire un check-in <FaArrowRight />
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

      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">
          Bienvenue, {session?.user?.prenom || session?.user?.nom}
        </h2>
        <p className="text-slate-600">
          Votre parcours de sevrage est unique. Chaque jour est une victoire.
          Continuez vos check-ins pour suivre votre progression.
        </p>
      </div>
    </div>
  );
}

export default function PatientDashboard() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <PatientContent />
    </Suspense>
  );
}