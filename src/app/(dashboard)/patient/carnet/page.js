import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Carnet from '@/models/Carnet';
import EntreeCarnet from '@/models/EntreeCarnet';
import User from '@/models/User';
import CarnetPatient from '@/components/patient/CarnetPatient';

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') redirect('/login');

  await dbConnect();

  let carnet = await Carnet.findOne({ patient: session.user.id }).lean();
  if (!carnet) {
    const created = await Carnet.create({ patient: session.user.id });
    carnet = created.toObject();
  }

  const entrees = await EntreeCarnet.find({ patient: session.user.id })
    .populate('auteur', 'nom prenom role')
    .sort({ dateEntree: -1 })
    .lean();

  const carnetSerialized = {
    _id: carnet._id.toString(),
    antecedents: carnet.antecedents || '',
    allergies: carnet.allergies || '',
    traitementsEnCours: carnet.traitementsEnCours || '',
    groupeSanguin: carnet.groupeSanguin || '',
    substancePrincipale: carnet.substancePrincipale || '',
    niveauAddiction: carnet.niveauAddiction || '',
    dateDebutSevrage: carnet.dateDebutSevrage
      ? new Date(carnet.dateDebutSevrage).toISOString().split('T')[0]
      : '',
    contactUrgenceNom: carnet.contactUrgenceNom || '',
    contactUrgenceTelephone: carnet.contactUrgenceTelephone || '',
    contactUrgenceRelation: carnet.contactUrgenceRelation || '',
    consentementPartageExperts: carnet.consentementPartageExperts || false,
    consentementPartageCentres: carnet.consentementPartageCentres || false,
  };

  const entreesSerialized = entrees.map((e) => ({
    _id: e._id.toString(),
    type: e.type,
    titre: e.titre,
    contenu: e.contenu,
    dateEntree: e.dateEntree.toISOString(),
    auteur: e.auteur
      ? {
          nom: e.auteur.nom,
          prenom: e.auteur.prenom,
          role: e.auteur.role,
        }
      : null,
  }));

  return (
    <CarnetPatient
      initialCarnet={carnetSerialized}
      initialEntrees={entreesSerialized}
    />
  );
}

export default function CarnetPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <Content />
    </Suspense>
  );
}