import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect, notFound } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';
import User from '@/models/User';
import Link from 'next/link';
import { FaArrowLeft, FaEye, FaVideo } from 'react-icons/fa';

async function Content({ params }) {
  const session = await auth();
  if (!session) redirect('/login');

  await dbConnect();
  const { id } = await params;

  const ressource = await Ressource.findByIdAndUpdate(
    id,
    { $inc: { vues: 1 } },
    { new: true }
  )
    .populate('auteur', 'nom prenom')
    .lean();

  if (!ressource) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/patient/ressources"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
      >
        <FaArrowLeft /> Retour aux ressources
      </Link>

      <article className="bg-white rounded-xl border border-slate-200 p-6 md:p-8">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
            {ressource.type}
          </span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <FaEye /> {ressource.vues} vues
          </span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          {ressource.titre}
        </h1>

        <p className="text-sm text-slate-500 mb-6">
          Par Dr. {ressource.auteur?.prenom} {ressource.auteur?.nom} ·{' '}
          {new Date(ressource.createdAt).toLocaleDateString('fr-FR')}
        </p>

        {ressource.type === 'video' && ressource.urlVideo && (
          <div className="aspect-video mb-6 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
            <a
              href={ressource.urlVideo}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 text-blue-600 hover:underline"
            >
              <FaVideo className="text-4xl" />
              <span>Regarder la vidéo</span>
            </a>
          </div>
        )}

        <div className="prose prose-slate max-w-none">
          <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">
            {ressource.contenu}
          </p>
        </div>

        {ressource.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-slate-100">
            {ressource.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

export default function RessourceDetailPage({ params }) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content params={params} />
    </Suspense>
  );
}