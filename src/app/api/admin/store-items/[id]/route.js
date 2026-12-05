import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import StoreItem from '@/models/StoreItem';
import Notification from '@/models/Notification';

async function requireAdmin() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'admin') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

// Admin retires a drug from a pharmacie's store (soft delete) + notifies
export async function PATCH(request, { params }) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { id } = await params;
    const { action, raison, envoyerNotification } = await request.json();

    const item = await StoreItem.findById(id).populate('medicament', 'nom');
    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });

    if (action === 'retirer') {
      item.publie = false;
      item.retireParAdmin = true;
      item.raisonRetrait = raison || 'Retiré par administrateur';
      await item.save();

      if (envoyerNotification !== false) {
        await Notification.create({
          destinataire: item.pharmacie,
          expediteur: guard.session.user.id,
          type: 'retrait_medicament',
          titre: 'Médicament retiré de votre boutique',
          message: `Le médicament "${item.medicament?.nom || 'inconnu'}" a été retiré de votre boutique. Raison : ${raison || 'Non précisée'}`,
          metadata: { storeItemId: item._id, medicamentId: item.medicament?._id },
        });
      }
      return NextResponse.json({ item });
    }

    if (action === 'restaurer') {
      item.publie = true;
      item.retireParAdmin = false;
      item.raisonRetrait = '';
      await item.save();
      return NextResponse.json({ item });
    }

    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 });
  } catch (error) {
    console.error('PATCH admin/store-item error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
