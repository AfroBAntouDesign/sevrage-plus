import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import User from '@/models/User';

// GET — récupère ou crée la conversation entre l'utilisateur connecté et [patientId]
// L'expert appelle avec patientId=ID_PATIENT
// Le patient appelle avec patientId=ID_EXPERT (on détecte le rôle)
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    await dbConnect();

    const { patientId: otherId } = await params;

    const me = await User.findById(session.user.id).select('role').lean();
    if (!me) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });

    let expertId, patientId;

    if (me.role === 'expert') {
      expertId = session.user.id;
      patientId = otherId;
    } else if (me.role === 'patient') {
      patientId = session.user.id;
      expertId = otherId;
    } else {
      return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });
    }

    // Verify the other user exists and has the opposite role
    const other = await User.findById(otherId).select('nom prenom email role avatar').lean();
    if (!other) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });

    if (me.role === 'expert' && other.role !== 'patient') {
      return NextResponse.json({ error: 'Ce n\'est pas un patient' }, { status: 400 });
    }
    if (me.role === 'patient' && other.role !== 'expert') {
      return NextResponse.json({ error: 'Ce n\'est pas un expert' }, { status: 400 });
    }

    let conv = await Conversation.findOne({ expert: expertId, patient: patientId })
      .populate('expert', 'nom prenom avatar')
      .populate('patient', 'nom prenom avatar')
      .lean();

    if (!conv) {
      const created = await Conversation.create({ expert: expertId, patient: patientId });
      conv = await Conversation.findById(created._id)
        .populate('expert', 'nom prenom avatar')
        .populate('patient', 'nom prenom avatar')
        .lean();
    }

    return NextResponse.json({ conversation: conv, me: me.role });
  } catch (error) {
    console.error('GET conversation error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
