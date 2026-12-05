import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Admission from '@/models/Admission';
import Programme from '@/models/Programme';
import User from '@/models/User';
import { FaInbox } from 'react-icons/fa';

const STATUT_LABELS = {
  en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  acceptee: { label: 'Acceptée', color: 'bg-green-100 text-green-700' },
  refusee: { label: 'Refusée', color: 'bg-red-100 text-red-700' },
  annulee: { label: 'Annulée', color: 'bg-slate-100 text-slate-700' },
  terminee: { label: 'Terminée', color: 'bg-blue-100 text-blue-700' },
};

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') redirect('/login');

  await dbConnect();

  const admissions = await Admission.find({ patient: session.user.id })
    .populate('programme', 'titre dureeJours prix')
    .populate('centre', 'nom prenom adresse')
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes candidatures</h1>
        <p className="text-slate-500">Suivez l'état de vos demandes d'admission</p>
      </div>

      {admissions.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaInbox className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Vous n'avez postulé à aucun programme</p>
        </div>
      ) : (
        <div className="space-y-3">
          {admissions.map((a) => {
            const statut = STATUT_LABELS[a.statut] || STATUT_LABELS.en_attente;
            return (
              <div key={a._id.toString()} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                    {statut.label}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900">{a.programme?.titre}</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Centre : {a.centre?.nom} {a.centre?.prenom}
                </p>
                {a.messagePatient && (
                  <p className="text-sm text-slate-500 mt-2 italic">
                    Votre message : {a.messagePatient}
                  </p>
                )}
                {a.reponseCentre && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-medium text-blue-700 mb-1">Réponse du centre :</p>
                    <p className="text-sm text-slate-700">{a.reponseCentre}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MesAdmissionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}