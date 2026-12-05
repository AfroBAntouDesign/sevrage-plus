import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Admission from '@/models/Admission';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();
    const { id } = await params;

    const admission = await Admission.findById(id);
    if (!admission) {
      return NextResponse.json({ error: 'Admission introuvable' }, { status: 404 });
    }

    const isCentre = admission.centre.toString() === session.user.id;
    const isPatient = admission.patient.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    const body = await request.json();
    const { statut, reponseCentre } = body;

    if (isCentre || isAdmin) {
      if (statut) admission.statut = statut;
      if (reponseCentre !== undefined) admission.reponseCentre = reponseCentre;
    } else if (isPatient) {
      // Le patient ne peut qu'annuler
      if (statut !== 'annulee') {
        return NextResponse.json(
          { error: 'Le patient ne peut qu\'annuler' },
          { status: 403 }
        );
      }
      admission.statut = 'annulee';
    } else {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    await admission.save();
    return NextResponse.json({ admission });
  } catch (error) {
    console.error('PATCH admission error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}