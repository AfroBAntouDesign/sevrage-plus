import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';
import ValidationRessourcesList from '@/components/expert/ValidationRessourcesList';

async function Content() {
  const session = await auth();
  if (!session || !['expert', 'admin'].includes(session.user.role)) {
    redirect('/login');
  }

  await dbConnect();

  const ressources = await Ressource.find({
    statut: 'en_attente',
    soumisParPatient: true,
  })
    .populate('auteur', 'nom prenom email')
    .sort({ createdAt: -1 })
    .lean();

  const serialized = ressources.map((r) => ({
    _id: r._id.toString(),
    titre: r.titre,
    contenu: r.contenu,
    type: r.type,
    urlVideo: r.urlVideo,
    tags: r.tags,
    createdAt: r.createdAt?.toISOString(),
    auteur: r.auteur
      ? {
          nom: r.auteur.nom,
          prenom: r.auteur.prenom,
          email: r.auteur.email,
        }
      : null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Ressources à valider
        </h1>
        <p className="text-slate-500">
          Relisez et validez les témoignages soumis par les patients
        </p>
      </div>

      <ValidationRessourcesList initialRessources={serialized} />
    </div>
  );
}

export default function ValidationRessourcesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}