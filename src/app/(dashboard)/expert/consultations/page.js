import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import ExpertConsultationCard from '@/components/expert/ExpertConsultationCard';
import { FaCalendarAlt } from 'react-icons/fa';

async function ConsultationsContent() {
  const session = await auth();
  if (!session || session.user.role !== 'expert') {
    redirect('/login');
  }

  await dbConnect();

  const consultations = await Consultation.find({ expert: session.user.id })
    .populate('patient', 'nom prenom email telephone')
    .sort({ dateHeure: -1 })
    .lean();

  // ✅ Sérialisation pour Client Component
  const serialized = consultations.map((c) => ({
    _id: c._id.toString(),
    statut: c.statut,
    type: c.type,
    motif: c.motif,
    compteRendu: c.compteRendu || '',
    notesExpert: c.notesExpert || '',
    dateHeure: c.dateHeure.toISOString(),
    duree: c.duree,
    patient: c.patient
      ? {
          _id: c.patient._id.toString(),
          nom: c.patient.nom,
          prenom: c.patient.prenom,
          email: c.patient.email,
          telephone: c.patient.telephone,
        }
      : null,
  }));

  const enAttente = serialized.filter((c) => c.statut === 'demandee');
  const autres = serialized.filter((c) => c.statut !== 'demandee');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes consultations</h1>
        <p className="text-slate-500">
          Gérez les demandes de vos patients et vos rendez-vous
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">
            Demandes en attente
            {enAttente.length > 0 && (
              <span className="ml-2 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                {enAttente.length}
              </span>
            )}
          </h2>
        </div>
        {enAttente.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            Aucune demande en attente
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {enAttente.map((c) => (
              <ExpertConsultationCard key={c._id} consultation={c} />
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Historique</h2>
        </div>
        {autres.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            <FaCalendarAlt className="text-4xl text-slate-300 mx-auto mb-3" />
            Aucune consultation dans l'historique
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {autres.map((c) => (
              <ExpertConsultationCard key={c._id} consultation={c} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExpertConsultationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <ConsultationsContent />
    </Suspense>
  );
}