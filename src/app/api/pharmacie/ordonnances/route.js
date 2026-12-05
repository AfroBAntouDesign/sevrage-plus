import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const populateOpts = [
      { path: 'patient', select: 'nom prenom email telephone' },
      { path: 'expert', select: 'nom prenom email' },
    ];

    const [disponibles, mesOrdonnances] = await Promise.all([
      Ordonnance.find({ statut: 'emise', pharmacie: null })
        .populate(populateOpts)
        .sort({ createdAt: -1 })
        .lean(),
      Ordonnance.find({ pharmacie: session.user.id })
        .populate(populateOpts)
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return NextResponse.json({ disponibles, mesOrdonnances });
  } catch (error) {
    console.error('GET pharmacie/ordonnances error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
