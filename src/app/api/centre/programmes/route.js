import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Programme from '@/models/Programme';
import Admission from '@/models/Admission';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const programmes = await Programme.find({ centre: session.user.id }).sort({ createdAt: -1 }).lean();

    const occupied = await Admission.aggregate([
      { $match: { centre: session.user._id, statut: 'acceptee' } },
      { $group: { _id: '$programme', count: { $sum: 1 } } },
    ]);
    const occupiedMap = new Map(occupied.map((a) => [String(a._id), a.count]));

    const enriched = programmes.map((p) => {
      const occupies = occupiedMap.get(String(p._id)) || 0;
      return {
        ...p,
        placesOccupees: occupies,
        placesDisponibles: Math.max(0, p.capacite - occupies),
      };
    });

    return NextResponse.json({ programmes: enriched });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const body = await request.json();
    if (!body.titre || !body.description || !body.dureeJours || !body.capacite) {
      return NextResponse.json({ error: 'Titre, description, durée et capacité requis' }, { status: 400 });
    }

    const programme = await Programme.create({
      centre: session.user.id,
      titre: body.titre,
      description: body.description,
      dureeJours: Number(body.dureeJours),
      capacite: Number(body.capacite),
      prix: Number(body.prix) || 0,
      typeAccompagnement: body.typeAccompagnement || 'residentiel',
      statut: body.statut || 'publie',
    });

    return NextResponse.json({ programme }, { status: 201 });
  } catch (error) {
    console.error('POST centre/programmes error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
