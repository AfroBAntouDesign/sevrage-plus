import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Programme from '@/models/Programme';

// GET — lister les programmes
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const mine = searchParams.get('mine') === 'true';

    let query = {};

    if (mine && session.user.role === 'centre') {
      // Le centre voit tous ses programmes (brouillon, publié, archivé)
      query.centre = session.user.id;
    } else {
      // Les autres ne voient que les programmes publiés
      query.statut = 'publie';
    }

    const programmes = await Programme.find(query)
      .populate('centre', 'nom prenom adresse')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ programmes });
  } catch (error) {
    console.error('GET programmes error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — créer un programme (centre uniquement)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (session.user.role !== 'centre') {
      return NextResponse.json(
        { error: 'Seuls les centres peuvent créer des programmes' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const {
      titre, description, dureeJours, capacite,
      prix, typeAccompagnement, statut,
    } = body;

    if (!titre || !description || !dureeJours || !capacite) {
      return NextResponse.json(
        { error: 'Titre, description, durée et capacité sont requis' },
        { status: 400 }
      );
    }

    const programme = await Programme.create({
      centre: session.user.id,
      titre,
      description,
      dureeJours: Number(dureeJours),
      capacite: Number(capacite),
      prix: Number(prix) || 0,
      typeAccompagnement: typeAccompagnement || 'residentiel',
      statut: statut || 'publie',
    });

    return NextResponse.json({ programme }, { status: 201 });
  } catch (error) {
    console.error('POST programme error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}