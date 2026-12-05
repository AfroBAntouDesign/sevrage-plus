import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';
import User from '@/models/User';
import Link from 'next/link';
import { FaClock, FaCheck, FaTimes, FaBook, FaPlus } from 'react-icons/fa';

const STATUT_LABELS = {
  en_attente: { label: 'En attente de validation', color: 'bg-yellow-100 text-yellow-700', icon: FaClock },
  publie: { label: 'Publié', color: 'bg-green-100 text-green-700', icon: FaCheck },
  refuse: { label: 'Refusé', color: 'bg-red-100 text-red-700', icon: FaTimes },
  archive: { label: 'Archivé', color: 'bg-slate-100 text-slate-700', icon: FaTimes },
  brouillon: { label: 'Brouillon', color: 'bg-slate-100 text-slate-700', icon: FaClock },
};

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') redirect('/login');

  await dbConnect();

  const ressources = await Ressource.find({
    auteur: session.user.id,
    soumisParPatient: true,
  })
    .populate('valideParExpert', 'nom prenom')
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes soumissions</h1>
          <p className="text-slate-500">Suivez l'état de vos témoignages</p>
        </div>
        <Link
          href="/patient/ressources/soumettre"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <FaPlus /> Nouvelle soumission
        </Link>
      </div>

      {ressources.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaBook className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">
            Vous n'avez encore soumis aucune ressource
          </p>
          <Link
            href="/patient/ressources/soumettre"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Partager mon histoire
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {ressources.map((r) => {
            const statut = STATUT_LABELS[r.statut] || STATUT_LABELS.en_attente;
            const Icon = statut.icon;
            return (
              <div key={r._id.toString()} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statut.color} flex items-center gap-1`}>
                    <Icon /> {statut.label}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {r.type}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900">{r.titre}</h3>
                <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                  {r.contenu.substring(0, 200)}
                </p>

                {r.statut === 'publie' && r.valideParExpert && (
                  <p className="text-xs text-green-700 mt-2">
                    ✅ Validé par Dr. {r.valideParExpert.prenom} {r.valideParExpert.nom}
                  </p>
                )}

                {r.statut === 'refuse' && r.motifRefus && (
                  <div className="mt-2 p-3 bg-red-50 rounded-lg">
                    <p className="text-xs font-medium text-red-700 mb-1">
                      Motif du refus :
                    </p>
                    <p className="text-sm text-red-800">{r.motifRefus}</p>
                  </div>
                )}

                {r.statut === 'publie' && (
                  <Link
                    href={`/patient/ressources/${r._id.toString()}`}
                    className="inline-block mt-3 text-sm text-blue-600 hover:underline font-medium"
                  >
                    Voir la ressource publiée →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MesSoumissionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}