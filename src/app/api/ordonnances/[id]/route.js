import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();
    const { id } = await params;

    const ordonnance = await Ordonnance.findById(id);
    if (!ordonnance) {
      return NextResponse.json({ error: 'Ordonnance introuvable' }, { status: 404 });
    }

    const body = await request.json();
    const { statut } = body;

    const isExpert = ordonnance.expert.toString() === session.user.id;
    const isPharmacie = session.user.role === 'pharmacie';
    const isAdmin = session.user.role === 'admin';

    // Pharmacie : valider ou délivrer
    if (isPharmacie || isAdmin) {
      if (!['validee', 'delivree'].includes(statut)) {
        return NextResponse.json({ error: 'Statut invalide' }, { status: 400 });
      }
      // La pharmacie s'approprie l'ordonnance en la validant
      if (statut === 'validee') {
        ordonnance.pharmacie = session.user.id;
        ordonnance.dateValidation = new Date();
      }
      if (statut === 'delivree') {
        ordonnance.dateDelivrance = new Date();
      }
      ordonnance.statut = statut;
      await ordonnance.save();
      return NextResponse.json({ ordonnance });
    }

    // Expert : annuler
    if (isExpert) {
      if (statut !== 'annulee') {
        return NextResponse.json({ error: 'L\'expert ne peut qu\'annuler' }, { status: 403 });
      }
      ordonnance.statut = 'annulee';
      await ordonnance.save();
      return NextResponse.json({ ordonnance });
    }

    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
  } catch (error) {
    console.error('PATCH ordonnance error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}