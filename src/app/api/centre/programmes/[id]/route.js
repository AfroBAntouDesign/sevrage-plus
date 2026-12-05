import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Programme from '@/models/Programme';

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const programme = await Programme.findById(id);
    if (!programme) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(programme.centre) !== session.user.id) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await request.json();
    ['titre', 'description', 'dureeJours', 'capacite', 'prix', 'typeAccompagnement', 'statut'].forEach((k) => {
      if (body[k] !== undefined) programme[k] = body[k];
    });
    await programme.save();

    return NextResponse.json({ programme });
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
    const p = await Programme.findById(id);
    if (!p) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    if (String(p.centre) !== session.user.id) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await Programme.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
