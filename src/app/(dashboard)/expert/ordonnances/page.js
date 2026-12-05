import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';
import { FaPrescriptionBottleAlt, FaPlus } from 'react-icons/fa';
import Link from 'next/link';

const STATUT_LABELS = {
  emise: { label: 'Émise', color: 'bg-yellow-100 text-yellow-700' },
  validee: { label: 'Validée pharmacie', color: 'bg-blue-100 text-blue-700' },
  delivree: { label: 'Délivrée', color: 'bg-green-100 text-green-700' },
  annulee: { label: 'Annulée', color: 'bg-red-100 text-red-700' },
};

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'expert') redirect('/login');

  await dbConnect();

  const ordonnances = await Ordonnance.find({ expert: session.user.id })
    .populate('patient', 'nom prenom email')
    .populate('pharmacie', 'nom prenom')
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Mes ordonnances</h1>
        <Link
          href="/expert/ordonnances/nouvelle"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <FaPlus /> Nouvelle ordonnance
        </Link>
        <p className="text-slate-500">Suivez les prescriptions émises</p>
      </div>

      {ordonnances.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaPrescriptionBottleAlt className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Aucune ordonnance émise</p>
        </div>
      ) : (
        <div className="space-y-3">
          {ordonnances.map((o) => {
            const statut = STATUT_LABELS[o.statut] || STATUT_LABELS.emise;
            return (
              <div key={o._id.toString()} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color}`}>
                    {statut.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(o.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <p className="font-medium text-slate-900">
                  Patient : {o.patient?.prenom} {o.patient?.nom}
                </p>
                {o.pharmacie && (
                  <p className="text-sm text-slate-600 mt-1">
                    Pharmacie : {o.pharmacie.nom} {o.pharmacie.prenom}
                  </p>
                )}
                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {o.lignes.map((l, i) => (
                    <li key={i}>
                      <strong>{l.medicament}</strong> — {l.dosage}, {l.duree}
                      {l.instructions && <span className="text-slate-500"> ({l.instructions})</span>}
                    </li>
                  ))}
                </ul>
                {o.notes && <p className="text-sm text-slate-500 mt-2 italic">{o.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExpertOrdonnancesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}