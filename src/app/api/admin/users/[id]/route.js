import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'admin') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });

    await dbConnect();
    const { id } = await params;

    const user = await User.findById(id)
      .select('email nom prenom role actif telephone adresse avatar emailVerifie createdAt updatedAt')
      .lean();

    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('GET admin/user error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'admin') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });

    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { actif, role } = body;

    const patch = {};
    if (typeof actif === 'boolean') patch.actif = actif;
    if (role) patch.role = role;

    const user = await User.findByIdAndUpdate(id, patch, { new: true })
      .select('email nom prenom role actif telephone adresse emailVerifie createdAt updatedAt');

    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('PATCH admin/user error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
