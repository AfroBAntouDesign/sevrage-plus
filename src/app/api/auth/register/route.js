import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User, { ROLES } from '@/models/User';

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { email, password, nom, prenom, telephone, role, adresse } = body;

    // Validation
    if (!email || !password || !nom) {
      return NextResponse.json(
        { error: 'Email, mot de passe et nom sont requis' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 8 caractères' },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Email invalide' }, { status: 400 });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }

    // Rôles autorisés à l'inscription publique
    const rolesAutorises = ['patient', 'expert', 'centre', 'pharmacie', 'partenaire'];
    const roleFinal = rolesAutorises.includes(role) ? role : 'patient';

    // Champs spécifiques aux centres et pharmacies
    const extraFields = {};
    if ((roleFinal === 'centre' || roleFinal === 'pharmacie') && adresse) {
      extraFields.adresse = adresse;
    }

    const user = await User.create({
      email: email.toLowerCase(),
      password,
      nom,
      prenom: prenom || '',
      telephone: telephone || '',
      role: roleFinal,
      ...extraFields,
    });

    return NextResponse.json(
      {
        message: 'Compte créé avec succès',
        user: {
          id: user._id,
          email: user.email,
          nom: user.nom,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du compte' },
      { status: 500 }
    );
  }
}