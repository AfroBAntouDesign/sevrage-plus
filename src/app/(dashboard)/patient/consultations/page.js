import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import User from '@/models/User';
import Link from 'next/link';
import PatientConsultationCard from '@/components/patient/PatientConsultationCard';
import { FaCalendarAlt, FaPlus } from 'react-icons/fa';

async function ConsultationsContent() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') {
    redirect('/login');
  }

  await dbConnect();

  const consultations = await Consultation.find({ patient: session.user.id })
    .populate('expert', 'nom prenom email')
    .sort({ dateHeure: -1 })
    .lean();

  // Sérialiser pour passer au Client Component
  const consultationsSerialized = consultations.map((c) => ({
    ...c,
    _id: c._id.toString(),
    patient: c.patient?.toString(),
    expert: c.expert
      ? {
          _id: c.expert._id.toString(),
          nom: c.expert.nom,
          prenom: c.expert.prenom,
          email: c.expert.email,
        }
      : null,
    dateHeure: c.dateHeure.toISOString(),
    createdAt: c.createdAt?.toISOString(),
    updatedAt: c.updatedAt?.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes consultations</h1>
          <p className="text-slate-500">Gérez vos rendez-vous avec les experts</p>
        </div>
        <Link
          href="/patient/consultations/nouvelle"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <FaPlus /> Nouvelle consultation
        </Link>
      </div>

      {consultationsSerialized.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaCalendarAlt className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">Aucune consultation pour le moment</p>
          <Link
            href="/patient/consultations/nouvelle"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Demander une consultation
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {consultationsSerialized.map((c) => (
            <PatientConsultationCard key={c._id} consultation={c} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ConsultationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <ConsultationsContent />
    </Suspense>
  );
}