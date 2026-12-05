import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import User from '@/models/User';

// GET — lister les consultations selon le rôle
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const statut = searchParams.get('statut');
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    let query = {};
    if (session.user.role === 'patient') {
      query.patient = session.user.id;
    } else if (session.user.role === 'expert') {
      query.expert = session.user.id;
    } else if (session.user.role === 'admin') {
      // L'admin voit tout
    } else {
      return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });
    }

    if (statut) query.statut = statut;

    const consultations = await Consultation.find(query)
      .populate('patient', 'nom prenom email')
      .populate('expert', 'nom prenom email')
      .sort({ dateHeure: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ consultations });
  } catch (error) {
    console.error('GET consultations error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — créer une demande de consultation
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    if (session.user.role !== 'patient') {
      return NextResponse.json(
        { error: 'Seuls les patients peuvent demander une consultation' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { expertId, dateHeure, type, motif } = body;

    if (!expertId || !dateHeure || !motif) {
      return NextResponse.json(
        { error: 'Expert, date/heure et motif sont requis' },
        { status: 400 }
      );
    }

    // Vérifier que l'expert existe et a bien le rôle expert
    const expert = await User.findById(expertId);
    if (!expert || expert.role !== 'expert') {
      return NextResponse.json({ error: 'Expert invalide' }, { status: 400 });
    }

    // Vérifier que le créneau est libre
    const dateObj = new Date(dateHeure);
    const conflit = await Consultation.findOne({
      expert: expertId,
      dateHeure: dateObj,
      statut: { $in: ['demandee', 'confirmee', 'en_cours'] },
    });

    if (conflit) {
      return NextResponse.json(
        { error: 'Ce créneau est déjà réservé par un autre patient' },
        { status: 400 }
      );
    }

    const consultation = await Consultation.create({
      patient: session.user.id,
      expert: expertId,
      dateHeure: dateObj,
      type: type || 'video',
      motif,
      statut: 'demandee',
    });

    return NextResponse.json({ consultation }, { status: 201 });
  } catch (error) {
    console.error('POST consultation error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}