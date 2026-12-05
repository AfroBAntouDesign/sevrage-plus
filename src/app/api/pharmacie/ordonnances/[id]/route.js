import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const { action } = await request.json();

    const ord = await Ordonnance.findById(id);
    if (!ord) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });

    // Valider = claim it (only if still emise and unclaimed)
    if (action === 'valider') {
      if (ord.statut !== 'emise' || ord.pharmacie) {
        return NextResponse.json({ error: 'Ordonnance déjà prise en charge' }, { status: 400 });
      }
      ord.statut = 'validee';
      ord.pharmacie = session.user.id;
      ord.dateValidation = new Date();
      await ord.save();
      return NextResponse.json({ ordonnance: ord });
    }

    // Délivrer — only own ordonnances, only after validation
    if (action === 'delivrer') {
      if (String(ord.pharmacie) !== session.user.id) {
        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
      }
      if (ord.statut !== 'validee') {
        return NextResponse.json({ error: 'L\'ordonnance doit être validée d\'abord' }, { status: 400 });
      }
      ord.statut = 'delivree';
      ord.dateDelivrance = new Date();
      await ord.save();
      return NextResponse.json({ ordonnance: ord });
    }

    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 });
  } catch (error) {
    console.error('PATCH pharmacie/ordonnance error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
