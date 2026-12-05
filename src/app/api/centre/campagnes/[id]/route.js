import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Campagne from '@/models/Campagne';
import Notification from '@/models/Notification';
import Admission from '@/models/Admission';
import User from '@/models/User';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const camp = await Campagne.findById(id);
    if (!camp) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(camp.centre) !== session.user.id) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });

    const body = await request.json();
    const previousStatut = camp.statut;

    ['titre', 'contenu', 'dateDebut', 'dateFin', 'cible', 'programmeCible', 'programme', 'lieu', 'dateEvenement'].forEach((k) => {
      if (body[k] !== undefined) camp[k] = body[k];
    });
    if (body.statut) camp.statut = body.statut;

    await camp.save();

    // Publish triggered
    if (previousStatut !== 'publiee' && camp.statut === 'publiee' && camp.type === 'communication') {
      let patientIds = [];
      if (camp.cible === 'tous_patients') {
        const all = await User.find({ role: 'patient', actif: true }).select('_id').lean();
        patientIds = all.map((p) => p._id);
      } else if (camp.cible === 'patients_du_centre') {
        const adm = await Admission.find({ centre: camp.centre, statut: 'acceptee' }).select('patient').lean();
        patientIds = [...new Set(adm.map((a) => String(a.patient)))];
      } else if (camp.cible === 'patients_programme' && camp.programmeCible) {
        const adm = await Admission.find({ programme: camp.programmeCible, statut: 'acceptee' }).select('patient').lean();
        patientIds = [...new Set(adm.map((a) => String(a.patient)))];
      }

      if (patientIds.length > 0) {
        await Notification.insertMany(
          patientIds.map((pid) => ({
            destinataire: pid,
            expediteur: camp.centre,
            type: 'info',
            titre: camp.titre,
            message: camp.contenu,
            metadata: { campagneId: camp._id },
          }))
        );
      }
      camp.destinataires = patientIds.length;
      camp.publieeLe = new Date();
      await camp.save();
    }

    return NextResponse.json({ campagne: camp });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();
    const { id } = await params;
    const camp = await Campagne.findById(id);
    if (!camp) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(camp.centre) !== session.user.id) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await Campagne.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
