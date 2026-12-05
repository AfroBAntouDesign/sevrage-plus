import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Admission from '@/models/Admission';
import Programme from '@/models/Programme';
import Notification from '@/models/Notification';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const { action, reponse } = await request.json();

    const admission = await Admission.findById(id).populate('programme', 'titre capacite');
    if (!admission) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(admission.centre) !== session.user.id) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    if (action === 'accepter') {
      // Capacity check
      const occupied = await Admission.countDocuments({
        programme: admission.programme._id,
        statut: 'acceptee',
      });
      if (occupied >= admission.programme.capacite) {
        return NextResponse.json({ error: 'Plus de places disponibles pour ce programme' }, { status: 400 });
      }
      admission.statut = 'acceptee';
    } else if (action === 'refuser') {
      admission.statut = 'refusee';
    } else if (action === 'terminer') {
      admission.statut = 'terminee';
    } else {
      return NextResponse.json({ error: 'Action inconnue' }, { status: 400 });
    }

    if (reponse !== undefined) admission.reponseCentre = reponse;
    await admission.save();

    // Notify patient
    await Notification.create({
      destinataire: admission.patient,
      expediteur: session.user.id,
      type: 'info',
      titre: `Admission ${admission.statut === 'acceptee' ? 'acceptée' : admission.statut === 'refusee' ? 'refusée' : 'terminée'}`,
      message: reponse || `Votre candidature pour "${admission.programme.titre}" a été ${admission.statut === 'acceptee' ? 'acceptée' : admission.statut === 'refusee' ? 'refusée' : 'terminée'}.`,
      metadata: { admissionId: admission._id },
    });

    return NextResponse.json({ admission });
  } catch (error) {
    console.error('PATCH centre/admission error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
