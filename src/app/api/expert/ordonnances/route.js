import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';
import Consultation from '@/models/Consultation';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const ordonnances = await Ordonnance.find({ expert: session.user.id })
      .populate('patient', 'nom prenom email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ ordonnances });
  } catch (error) {
    console.error('GET expert/ordonnances error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const body = await request.json();
    const { patientId, lignes, exercices, notes, consultationId } = body;

    if (!patientId) return NextResponse.json({ error: 'Patient requis' }, { status: 400 });

    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return NextResponse.json({ error: 'Patient introuvable' }, { status: 400 });
    }

    const meds = Array.isArray(lignes) ? lignes.filter((l) => l.medicament?.trim()) : [];
    const exos = Array.isArray(exercices) ? exercices.filter((e) => e.titre?.trim()) : [];

    if (meds.length === 0 && exos.length === 0) {
      return NextResponse.json(
        { error: 'Ajoutez au moins un médicament ou un exercice' },
        { status: 400 }
      );
    }

    // If consultationId provided, verify ownership
    if (consultationId) {
      const consult = await Consultation.findById(consultationId);
      if (!consult || String(consult.expert) !== session.user.id) {
        return NextResponse.json({ error: 'Consultation invalide' }, { status: 400 });
      }
    }

    const ordonnance = await Ordonnance.create({
      consultation: consultationId || null,
      patient: patientId,
      expert: session.user.id,
      lignes: meds,
      exercices: exos,
      notes: notes || '',
      statut: 'emise',
    });

    return NextResponse.json({ ordonnance }, { status: 201 });
  } catch (error) {
    console.error('POST expert/ordonnances error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
