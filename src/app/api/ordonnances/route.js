import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ordonnance from '@/models/Ordonnance';
import Consultation from '@/models/Consultation';

// GET — lister selon le rôle
export async function GET(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();

    let query = {};
    if (session.user.role === 'patient') {
      query.patient = session.user.id;
    } else if (session.user.role === 'expert') {
      query.expert = session.user.id;
    } else if (session.user.role === 'pharmacie') {
      // La pharmacie voit toutes les ordonnances émises ou validées
      query.statut = { $in: ['emise', 'validee'] };
    } else if (session.user.role === 'admin') {
      // Toutes
    } else {
      return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });
    }

    const ordonnances = await Ordonnance.find(query)
      .populate('patient', 'nom prenom email telephone')
      .populate('expert', 'nom prenom email')
      .populate('pharmacie', 'nom prenom')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ ordonnances });
  } catch (error) {
    console.error('GET ordonnances error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — créer une ordonnance (expert)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    if (session.user.role !== 'expert') {
      return NextResponse.json(
        { error: 'Seuls les experts peuvent prescrire' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { patientId, consultationId, lignes, notes } = body;

    if (!patientId || !lignes || lignes.length === 0) {
      return NextResponse.json(
        { error: 'Patient et au moins un médicament requis' },
        { status: 400 }
      );
    }

    // Si consultation fournie, vérifier qu'elle appartient à cet expert
    if (consultationId) {
      const consultation = await Consultation.findById(consultationId);
      if (!consultation || consultation.expert.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Consultation invalide' }, { status: 400 });
      }
    }

    const ordonnance = await Ordonnance.create({
      patient: patientId,
      expert: session.user.id,
      consultation: consultationId || null,
      lignes,
      notes: notes || '',
      statut: 'emise',
    });

    return NextResponse.json({ ordonnance }, { status: 201 });
  } catch (error) {
    console.error('POST ordonnance error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}