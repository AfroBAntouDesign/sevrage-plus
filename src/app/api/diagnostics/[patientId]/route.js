import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Diagnostic from '@/models/Diagnostic';

// Only experts can read/write diagnostics on a patient
async function requireExpert() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'expert') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

export async function GET(request, { params }) {
  try {
    const guard = await requireExpert();
    if (guard.error) return guard.error;
    await dbConnect();

    const { patientId } = await params;
    const diag = await Diagnostic.findOne({ expert: guard.session.user.id, patient: patientId }).lean();

    return NextResponse.json({ diagnostic: diag || null });
  } catch (error) {
    console.error('GET diagnostic error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const guard = await requireExpert();
    if (guard.error) return guard.error;
    await dbConnect();

    const { patientId } = await params;
    const body = await request.json();

    const patch = {};
    ['symptomes', 'antecedents', 'evaluation', 'conclusion', 'gravite'].forEach((k) => {
      if (body[k] !== undefined) patch[k] = body[k];
    });

    const diag = await Diagnostic.findOneAndUpdate(
      { expert: guard.session.user.id, patient: patientId },
      { $set: patch, $setOnInsert: { expert: guard.session.user.id, patient: patientId } },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({ diagnostic: diag });
  } catch (error) {
    console.error('PATCH diagnostic error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
