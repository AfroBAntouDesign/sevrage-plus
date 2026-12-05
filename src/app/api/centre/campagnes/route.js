import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Campagne from '@/models/Campagne';
import Notification from '@/models/Notification';
import Admission from '@/models/Admission';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const campagnes = await Campagne.find({ centre: session.user.id })
      .populate('programme', 'titre')
      .populate('programmeCible', 'titre')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ campagnes });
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
    if (!body.type || !body.titre || !body.contenu) {
      return NextResponse.json({ error: 'Type, titre et contenu requis' }, { status: 400 });
    }

    const data = {
      centre: session.user.id,
      type: body.type,
      titre: body.titre,
      contenu: body.contenu,
      statut: body.statut || 'brouillon',
      dateDebut: body.dateDebut || null,
      dateFin: body.dateFin || null,
    };

    if (body.type === 'communication') {
      data.cible = body.cible || 'tous_patients';
      data.programmeCible = body.programmeCible || null;
    } else {
      data.programme = body.programme || null;
      data.lieu = body.lieu || '';
      data.dateEvenement = body.dateEvenement || null;
    }

    const campagne = await Campagne.create(data);

    // If published immediately and communication → send notifications
    if (campagne.statut === 'publiee' && campagne.type === 'communication') {
      await notifyPatients(campagne, session.user.id);
    }

    return NextResponse.json({ campagne }, { status: 201 });
  } catch (error) {
    console.error('POST centre/campagnes error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

async function notifyPatients(campagne, centreId) {
  let patientIds = [];
  if (campagne.cible === 'tous_patients') {
    const all = await User.find({ role: 'patient', actif: true }).select('_id').lean();
    patientIds = all.map((p) => p._id);
  } else if (campagne.cible === 'patients_du_centre') {
    const adm = await Admission.find({ centre: centreId, statut: 'acceptee' }).select('patient').lean();
    patientIds = [...new Set(adm.map((a) => String(a.patient)))].map((id) => id);
  } else if (campagne.cible === 'patients_programme' && campagne.programmeCible) {
    const adm = await Admission.find({ programme: campagne.programmeCible, statut: 'acceptee' }).select('patient').lean();
    patientIds = [...new Set(adm.map((a) => String(a.patient)))];
  }

  if (patientIds.length === 0) {
    campagne.destinataires = 0;
    campagne.publieeLe = new Date();
    await campagne.save();
    return;
  }

  await Notification.insertMany(
    patientIds.map((pid) => ({
      destinataire: pid,
      expediteur: centreId,
      type: 'info',
      titre: campagne.titre,
      message: campagne.contenu,
      metadata: { campagneId: campagne._id },
    }))
  );

  campagne.destinataires = patientIds.length;
  campagne.publieeLe = new Date();
  await campagne.save();
}
