import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Medicament from '@/models/Medicament';
import StoreItem from '@/models/StoreItem';

async function requireAdmin() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'admin') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

export async function GET(request, { params }) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { id } = await params;
    const medicament = await Medicament.findById(id).lean();
    if (!medicament) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    return NextResponse.json({ medicament });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const medicament = await Medicament.findByIdAndUpdate(id, body, { new: true });
    if (!medicament) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    return NextResponse.json({ medicament });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { id } = await params;
    await Medicament.findByIdAndDelete(id);
    // Also hide from all stores
    await StoreItem.updateMany(
      { medicament: id },
      { publie: false, retireParAdmin: true, raisonRetrait: 'Médicament retiré du catalogue' }
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
