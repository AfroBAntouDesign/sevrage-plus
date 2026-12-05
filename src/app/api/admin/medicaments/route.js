import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Medicament from '@/models/Medicament';

async function requireAdmin() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'admin') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

export async function GET(request) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const actif = searchParams.get('actif');

    const query = {};
    if (q) query.$or = [
      { nom: { $regex: q, $options: 'i' } },
      { dci: { $regex: q, $options: 'i' } },
      { categorie: { $regex: q, $options: 'i' } },
    ];
    if (actif === 'true') query.actif = true;
    if (actif === 'false') query.actif = false;

    const medicaments = await Medicament.find(query).sort({ nom: 1 }).lean();
    return NextResponse.json({ medicaments });
  } catch (error) {
    console.error('GET admin/medicaments error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();

    const body = await request.json();
    if (!body.nom) return NextResponse.json({ error: 'Nom requis' }, { status: 400 });

    const med = await Medicament.create({ ...body, creePar: guard.session.user.id });
    return NextResponse.json({ medicament: med }, { status: 201 });
  } catch (error) {
    console.error('POST admin/medicaments error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
