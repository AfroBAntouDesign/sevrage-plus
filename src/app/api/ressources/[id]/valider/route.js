import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    if (!['expert', 'admin'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    await dbConnect();
    const { id } = await params;

    const body = await request.json();
    const { action, motifRefus } = body;

    const ressource = await Ressource.findById(id);
    if (!ressource) {
      return NextResponse.json({ error: 'Ressource introuvable' }, { status: 404 });
    }

    if (ressource.statut !== 'en_attente') {
      return NextResponse.json(
        { error: 'Cette ressource a déjà été traitée' },
        { status: 400 }
      );
    }

    if (action === 'valider') {
      ressource.statut = 'publie';
      ressource.valideParExpert = session.user.id;
      ressource.motifRefus = '';
    } else if (action === 'refuser') {
      ressource.statut = 'refuse';
      ressource.valideParExpert = session.user.id;
      ressource.motifRefus = motifRefus || 'Non conforme';
    } else {
      return NextResponse.json({ error: 'Action invalide' }, { status: 400 });
    }

    await ressource.save();
    return NextResponse.json({ ressource });
  } catch (error) {
    console.error('Validation ressource error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}