import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import CheckIn from '@/models/CheckIn';

// GET — lister les check-ins du patient connecté
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '30', 10);

    const checkIns = await CheckIn.find({ patient: session.user.id })
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ checkIns });
  } catch (error) {
    console.error('GET check-ins error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — créer un check-in
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (session.user.role !== 'patient') {
      return NextResponse.json(
        { error: 'Seuls les patients peuvent faire des check-ins' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { humeur, niveauEnvie, rechute, note } = body;

    // Validation
    if (humeur == null || niveauEnvie == null) {
      return NextResponse.json(
        { error: "L'humeur et le niveau d'envie sont requis" },
        { status: 400 }
      );
    }
    if (humeur < 1 || humeur > 10) {
      return NextResponse.json(
        { error: "L'humeur doit être entre 1 et 10" },
        { status: 400 }
      );
    }
    if (niveauEnvie < 0 || niveauEnvie > 10) {
      return NextResponse.json(
        { error: "Le niveau d'envie doit être entre 0 et 10" },
        { status: 400 }
      );
    }

    // Vérifier si un check-in existe déjà aujourd'hui
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const existing = await CheckIn.findOne({
      patient: session.user.id,
      date: { $gte: startOfDay },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Vous avez déjà fait un check-in aujourd\'hui' },
        { status: 400 }
      );
    }

    const checkIn = await CheckIn.create({
      patient: session.user.id,
      humeur,
      niveauEnvie,
      rechute: !!rechute,
      note: note || '',
    });

    return NextResponse.json({ checkIn }, { status: 201 });
  } catch (error) {
    console.error('POST check-in error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}