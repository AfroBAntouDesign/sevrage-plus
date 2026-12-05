import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect, notFound } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Carnet from '@/models/Carnet';
import EntreeCarnet from '@/models/EntreeCarnet';
import ExpertPatientDashboard from '@/components/expert/ExpertPatientDashboard';

async function Content({ params }) {
  const session = await auth();
  if (!session || !['expert', 'admin'].includes(session.user.role)) {
    redirect('/login');
  }

  await dbConnect();
  const { id } = await params;

  const patient = await User.findById(id).select('nom prenom email telephone role').lean();
  if (!patient || patient.role !== 'patient') notFound();

  const carnet = await Carnet.findOne({ patient: id }).lean();
  const entrees = await EntreeCarnet.find({ patient: id })
    .populate('auteur', 'nom prenom role')
    .sort({ dateEntree: -1 })
    .lean();

  const hasConsent = carnet?.consentementPartageExperts || false;

  const carnetSerialized = carnet
    ? {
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
        consentementPartageExperts: hasConsent,
      }
    : null;

  const entreesSerialized = entrees.map((e) => ({
    _id: e._id.toString(),
    type: e.type,
    titre: e.titre,
    contenu: e.contenu,
    dateEntree: e.dateEntree.toISOString(),
    auteur: e.auteur
      ? { nom: e.auteur.nom, prenom: e.auteur.prenom, role: e.auteur.role }
      : null,
  }));

  return (
    <ExpertPatientDashboard
      patient={{
        _id: patient._id.toString(),
        nom: patient.nom,
        prenom: patient.prenom,
        email: patient.email,
        telephone: patient.telephone,
      }}
      carnet={carnetSerialized}
      entrees={entreesSerialized}
      hasConsent={hasConsent}
    />
  );
}

export default function ExpertPatientCarnetPage({ params }) {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <Content params={params} />
    </Suspense>
  );
}
