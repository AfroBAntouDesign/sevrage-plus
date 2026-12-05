import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    await dbConnect();

    const user = await User.findById(session.user.id)
      .select('email nom prenom telephone adresse avatar role createdAt')
      .lean();

    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('GET profile error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    await dbConnect();

    const body = await request.json();
    const patch = {};

    if (body.nom !== undefined) patch.nom = String(body.nom).trim();
    if (body.prenom !== undefined) patch.prenom = String(body.prenom).trim();
    if (body.telephone !== undefined) patch.telephone = String(body.telephone).trim();
    if (body.adresse !== undefined) patch.adresse = String(body.adresse).trim();

    // Avatar: base64 string, ~500KB max (approx 700KB base64 chars)
    if (body.avatar !== undefined) {
      if (body.avatar === null || body.avatar === '') {
        patch.avatar = '';
      } else if (typeof body.avatar === 'string') {
        if (body.avatar.length > 2800000) {
          return NextResponse.json({ error: 'Image trop volumineuse (max 2 MB)' }, { status: 400 });
        }
        if (!body.avatar.startsWith('data:image/')) {
          return NextResponse.json({ error: 'Format d\'image invalide' }, { status: 400 });
        }
        patch.avatar = body.avatar;
      }
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'Aucun champ à mettre à jour' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(session.user.id, patch, { new: true })
      .select('email nom prenom telephone adresse avatar role');

    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('PATCH profile error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
