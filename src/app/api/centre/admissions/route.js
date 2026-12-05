import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Admission from '@/models/Admission';
import Programme from '@/models/Programme';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const admissions = await Admission.find({ centre: session.user.id })
      .populate('patient', 'nom prenom email telephone')
      .populate('programme', 'titre capacite placesDisponibles')
      .sort({ createdAt: -1 })
      .lean();

    // Compute places for each programme
    const progIds = [...new Set(admissions.map((a) => String(a.programme?._id || '')).filter(Boolean))];
    const occupied = await Admission.aggregate([
      { $match: { programme: { $in: progIds.map((id) => new (require('mongoose').Types.ObjectId)(id)) }, statut: 'acceptee' } },
      { $group: { _id: '$programme', count: { $sum: 1 } } },
    ]);
    const occMap = new Map(occupied.map((o) => [String(o._id), o.count]));

    const enriched = admissions.map((a) => ({
      ...a,
      programme: a.programme ? {
        ...a.programme,
        placesDisponibles: Math.max(0, a.programme.capacite - (occMap.get(String(a.programme._id)) || 0)),
      } : null,
    }));

    return NextResponse.json({ admissions: enriched });
  } catch (error) {
    console.error('GET centre/admissions error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
