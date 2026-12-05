import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';
import User from '@/models/User';
import Link from 'next/link';
import { FaBook, FaVideo, FaPlus, FaQuoteLeft, FaEye } from 'react-icons/fa';

const TYPE_ICONS = {
  article: FaBook,
  video: FaVideo,
  temoignage: FaQuoteLeft,
};

const TYPE_LABELS = {
  article: 'Article',
  video: 'Vidéo',
  temoignage: 'Témoignage',
};

async function Content() {
  const session = await auth();
  if (!session) redirect('/login');

  await dbConnect();

  const ressources = await Ressource.find({ statut: 'publie' })
    .populate('auteur', 'nom prenom')
    .sort({ createdAt: -1 })
    .lean();

  const serialized = ressources.map((r) => ({
    _id: r._id.toString(),
    titre: r.titre,
    contenu: r.contenu,
    type: r.type,
    vues: r.vues,
    auteur: r.auteur
      ? { nom: r.auteur.nom, prenom: r.auteur.prenom }
      : null,
  }));

  return (
    <div className="space-y-6">
      {/* En-tête unique avec les actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ressources</h1>
          <p className="text-slate-500">
            Articles, vidéos et témoignages validés par des experts
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/patient/ressources/mes-soumissions"
            className="inline-flex items-center gap-2 border border-slate-300 hover:border-slate-400 text-slate-700 font-medium px-4 py-2 rounded-lg transition"
          >
            Mes soumissions
          </Link>
          <Link
            href="/patient/ressources/soumettre"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <FaPlus /> Partager mon histoire
          </Link>
        </div>
      </div>

      {serialized.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600">
            Aucune ressource disponible pour le moment
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {serialized.map((r) => {
            const Icon = TYPE_ICONS[r.type] || FaBook;
            return (
              <Link
                key={r._id}
                href={`/patient/ressources/${r._id}`}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-blue-300 transition flex flex-col"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Icon className="text-blue-600" />
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {TYPE_LABELS[r.type]}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
                  {r.titre}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-3 flex-1">
                  {r.contenu.substring(0, 150)}...
                </p>
                <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
                  <span>
                    {r.auteur ? `${r.auteur.prenom} ${r.auteur.nom}` : 'Auteur inconnu'}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaEye /> {r.vues}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PatientRessourcesPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <Content />
    </Suspense>
  );
}