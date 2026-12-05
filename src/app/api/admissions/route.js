import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Admission from '@/models/Admission';
import Programme from '@/models/Programme';

// GET — lister les admissions
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const statut = searchParams.get('statut');

    let query = {};
    if (session.user.role === 'patient') {
      query.patient = session.user.id;
    } else if (session.user.role === 'centre') {
      query.centre = session.user.id;
    } else if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });
    }

    if (statut) query.statut = statut;

    const admissions = await Admission.find(query)
      .populate('programme', 'titre dureeJours prix')
      .populate('patient', 'nom prenom email telephone')
      .populate('centre', 'nom prenom')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ admissions });
  } catch (error) {
    console.error('GET admissions error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — postuler à un programme (patient)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    if (session.user.role !== 'patient') {
      return NextResponse.json(
        { error: 'Seuls les patients peuvent postuler' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { programmeId, messagePatient } = body;

    if (!programmeId) {
      return NextResponse.json({ error: 'Programme requis' }, { status: 400 });
    }

    const programme = await Programme.findById(programmeId);
    if (!programme || programme.statut !== 'publie') {
      return NextResponse.json(
        { error: 'Programme indisponible' },
        { status: 400 }
      );
    }

    // Vérifier doublon
    const existing = await Admission.findOne({
      programme: programmeId,
      patient: session.user.id,
    });
    if (existing) {
      return NextResponse.json(
        { error: 'Vous avez déjà postulé à ce programme' },
        { status: 400 }
      );
    }

    const admission = await Admission.create({
      programme: programmeId,
      patient: session.user.id,
      centre: programme.centre,
      messagePatient: messagePatient || '',
      statut: 'en_attente',
    });

    return NextResponse.json({ admission }, { status: 201 });
  } catch (error) {
    console.error('POST admission error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}