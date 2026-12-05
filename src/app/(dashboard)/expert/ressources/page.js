import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';
import RessourcesManager from '@/components/expert/RessourcesManager';
import Link from 'next/link';
import { FaCheck } from 'react-icons/fa';

async function Content() {
  const session = await auth();
  if (!session) redirect('/login');
  if (!['expert', 'admin'].includes(session.user.role)) redirect('/login');

  await dbConnect();

  const ressources = await Ressource.find({ auteur: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  // Compter les ressources en attente de validation (soumises par des patients)
  const enAttenteCount = await Ressource.countDocuments({
    statut: 'en_attente',
    soumisParPatient: true,
  });

  const serialized = ressources.map((r) => ({
    _id: r._id.toString(),
    titre: r.titre,
    contenu: r.contenu,
    type: r.type,
    urlVideo: r.urlVideo || '',
    tags: r.tags || [],
    statut: r.statut,
    vues: r.vues || 0,
  }));

  return (
    <div className="space-y-4">
      {/* Bandeau avec bouton À valider (si des ressources attendent) */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes ressources</h1>
          <p className="text-slate-500">
            Articles, vidéos et témoignages que vous avez publiés
          </p>
        </div>
        <Link
          href="/expert/ressources/validation"
          className={`inline-flex items-center gap-2 font-medium px-4 py-2 rounded-lg transition border ${
            enAttenteCount > 0
              ? 'bg-orange-500 hover:bg-orange-600 text-white border-orange-500'
              : 'border-slate-300 hover:border-slate-400 text-slate-700'
          }`}
        >
          <FaCheck />
          À valider
          {enAttenteCount > 0 && (
            <span className="ml-1 bg-white text-orange-600 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {enAttenteCount}
            </span>
          )}
        </Link>
      </div>

      <RessourcesManager initialRessources={serialized} />
    </div>
  );
}

export default function ExpertRessourcesPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <Content />
    </Suspense>
  );
}