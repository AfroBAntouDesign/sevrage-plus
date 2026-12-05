import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import User from '@/models/User';
import Carnet from '@/models/Carnet';
import Link from 'next/link';
import { FaUser, FaEnvelope, FaLock, FaUnlock, FaArrowRight } from 'react-icons/fa';

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'expert') redirect('/login');

  await dbConnect();

  // Récupérer les patients uniques ayant consulté cet expert
  const consultations = await Consultation.find({ expert: session.user.id })
    .select('patient')
    .lean();

  const patientIds = [...new Set(consultations.map((c) => c.patient.toString()))];

  const patients = await User.find({ _id: { $in: patientIds } })
    .select('nom prenom email telephone')
    .lean();

  // Récupérer les consentements
  const carnets = await Carnet.find({ patient: { $in: patientIds } })
    .select('patient consentementPartageExperts')
    .lean();

  const consentMap = {};
  carnets.forEach((c) => {
    consentMap[c.patient.toString()] = c.consentementPartageExperts;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes patients</h1>
        <p className="text-slate-500">
          {patients.length} patient{patients.length > 1 ? 's' : ''} suivi
          {patients.length > 1 ? 's' : ''}
        </p>
      </div>

      {patients.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaUser className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Aucun patient pour le moment</p>
        </div>
      ) : (
        <div className="space-y-3">
          {patients.map((p) => {
            const hasConsent = consentMap[p._id.toString()];
            return (
              <Link
                key={p._id.toString()}
                href={`/expert/patients/${p._id.toString()}`}
                className="block bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-blue-300 transition"
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-slate-900">
                        {p.prenom} {p.nom}
                      </p>
                      {hasConsent ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                          <FaUnlock /> Consentement
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 flex items-center gap-1">
                          <FaLock /> Pas de consentement
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 flex items-center gap-2">
                      <FaEnvelope /> {p.email}
                    </p>
                  </div>
                  <FaArrowRight className="text-slate-400" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExpertPatientsPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <Content />
    </Suspense>
  );
}