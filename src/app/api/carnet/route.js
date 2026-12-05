import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Carnet from '@/models/Carnet';
import EntreeCarnet from '@/models/EntreeCarnet';

// GET — carnet du patient connecté (ou d'un patient si expert avec consentement)
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    let targetId = session.user.id;

    // Expert consulte le carnet d'un patient
    if (patientId && patientId !== session.user.id) {
      if (!['expert', 'admin'].includes(session.user.role)) {
        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
      }
      const carnet = await Carnet.findOne({ patient: patientId });
      if (!carnet || !carnet.consentementPartageExperts) {
        return NextResponse.json(
          { error: 'Le patient n\'a pas donné son consentement' },
          { status: 403 }
        );
      }
      targetId = patientId;
    }

    // Créer un carnet vide si inexistant (pour le patient)
    let carnet = await Carnet.findOne({ patient: targetId });
    if (!carnet && targetId === session.user.id) {
      carnet = await Carnet.create({ patient: targetId });
    }

    const entrees = await EntreeCarnet.find({ patient: targetId })
      .populate('auteur', 'nom prenom role')
      .sort({ dateEntree: -1 })
      .lean();

    return NextResponse.json({ carnet, entrees });
  } catch (error) {
    console.error('GET carnet error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH — mettre à jour le carnet (patient uniquement)
export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    if (session.user.role !== 'patient') {
      return NextResponse.json(
        { error: 'Seul le patient peut modifier son carnet' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const champs = [
      'antecedents', 'allergies', 'traitementsEnCours', 'groupeSanguin',
      'substancePrincipale', 'niveauAddiction', 'dateDebutSevrage',
      'contactUrgenceNom', 'contactUrgenceTelephone', 'contactUrgenceRelation',
      'consentementPartageExperts', 'consentementPartageCentres',
    ];

    let carnet = await Carnet.findOne({ patient: session.user.id });
    if (!carnet) {
      carnet = await Carnet.create({ patient: session.user.id });
    }

    for (const champ of champs) {
      if (body[champ] !== undefined) {
        if (champ === 'dateDebutSevrage' && body[champ]) {
          carnet[champ] = new Date(body[champ]);
        } else {
          carnet[champ] = body[champ];
        }
      }
    }

    await carnet.save();
    return NextResponse.json({ carnet });
  } catch (error) {
    console.error('PATCH carnet error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}