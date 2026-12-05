import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import StoreItem from '@/models/StoreItem';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const item = await StoreItem.findById(id);
    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(item.pharmacie) !== session.user.id) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }
    if (item.retireParAdmin) {
      return NextResponse.json({ error: 'Ce médicament a été retiré par un administrateur' }, { status: 403 });
    }

    const { prix, stock, publie } = await request.json();
    if (prix != null) item.prix = prix;
    if (stock != null) item.stock = stock;
    if (typeof publie === 'boolean') item.publie = publie;
    await item.save();

    return NextResponse.json({ item });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const item = await StoreItem.findById(id);
    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(item.pharmacie) !== session.user.id) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }
    await StoreItem.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
