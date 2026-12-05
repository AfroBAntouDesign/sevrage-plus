import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Programme from '@/models/Programme';
import Admission from '@/models/Admission';
import User from '@/models/User';
import ProgrammeCard from '@/components/patient/ProgrammeCard';
import { FaBuilding } from 'react-icons/fa';

async function ProgrammesContent() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') redirect('/login');

  await dbConnect();

  const programmes = await Programme.find({ statut: 'publie' })
    .populate('centre', 'nom prenom adresse')
    .sort({ createdAt: -1 })
    .lean();

  const mesAdmissions = await Admission.find({ patient: session.user.id })
    .select('programme statut')
    .lean();

  const admissionsMap = {};
  mesAdmissions.forEach((a) => {
    admissionsMap[a.programme.toString()] = a.statut;
  });

  // Sérialisation pour Client Component
  const serialized = programmes.map((p) => ({
    _id: p._id.toString(),
    titre: p.titre,
    description: p.description,
    dureeJours: p.dureeJours,
    capacite: p.capacite,
    prix: p.prix,
    typeAccompagnement: p.typeAccompagnement,
    centre: p.centre
      ? {
          _id: p.centre._id.toString(),
          nom: p.centre.nom,
          prenom: p.centre.prenom,
          adresse: p.centre.adresse,
        }
      : null,
    monStatut: admissionsMap[p._id.toString()] || null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Programmes disponibles</h1>
        <p className="text-slate-500">
          Découvrez les programmes d'accompagnement proposés par les centres
        </p>
      </div>

      {serialized.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FaBuilding className="text-5xl text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Aucun programme disponible pour le moment</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {serialized.map((p) => (
            <ProgrammeCard key={p._id} programme={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProgrammesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <ProgrammesContent />
    </Suspense>
  );
}