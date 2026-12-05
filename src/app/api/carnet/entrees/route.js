import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import EntreeCarnet from '@/models/EntreeCarnet';
import Carnet from '@/models/Carnet';

// POST — ajouter une entrée (expert uniquement, sur un patient avec consentement)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    if (!['expert', 'admin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Seuls les experts peuvent ajouter des entrées' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { patientId, type, titre, contenu, consultationId } = body;

    if (!patientId || !titre || !contenu) {
      return NextResponse.json(
        { error: 'Patient, titre et contenu requis' },
        { status: 400 }
      );
    }

    // Vérifier le consentement du patient
    const carnet = await Carnet.findOne({ patient: patientId });
    if (!carnet || !carnet.consentementPartageExperts) {
      return NextResponse.json(
        { error: 'Le patient n\'a pas donné son consentement' },
        { status: 403 }
      );
    }

    const entree = await EntreeCarnet.create({
      patient: patientId,
      auteur: session.user.id,
      type: type || 'note',
      titre,
      contenu,
      consultation: consultationId || null,
    });

    return NextResponse.json({ entree }, { status: 201 });
  } catch (error) {
    console.error('POST entree carnet error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}