import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';

// PATCH — changer le statut (confirmer, annuler, terminer)
export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await dbConnect();

    // Next.js 16 : params est async
    const { id } = await params;

    const body = await request.json();
    const { statut, notesExpert, compteRendu } = body;

    const consultation = await Consultation.findById(id);
    if (!consultation) {
      return NextResponse.json(
        { error: 'Consultation introuvable' },
        { status: 404 }
      );
    }

    // Règles d'autorisation
    const isPatient = consultation.patient.toString() === session.user.id;
    const isExpert = consultation.expert.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    if (!isPatient && !isExpert && !isAdmin) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // Le patient ne peut qu'annuler
    if (isPatient && !isAdmin && statut !== 'annulee') {
      return NextResponse.json(
        { error: 'Le patient ne peut qu\'annuler' },
        { status: 403 }
      );
    }

    if (statut) consultation.statut = statut;
    if (notesExpert !== undefined && isExpert) consultation.notesExpert = notesExpert;
    if (compteRendu !== undefined && isExpert) consultation.compteRendu = compteRendu;

    await consultation.save();

    return NextResponse.json({ consultation });
  } catch (error) {
    console.error('PATCH consultation error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}