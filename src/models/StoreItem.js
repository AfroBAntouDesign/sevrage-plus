import mongoose from 'mongoose';

const StoreItemSchema = new mongoose.Schema(
  {
    pharmacie: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medicament: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicament', required: true },
    prix: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    publie: { type: Boolean, default: true },
    retireParAdmin: { type: Boolean, default: false },
    raisonRetrait: { type: String, default: '' },
  },
  { timestamps: true }
);

StoreItemSchema.index({ pharmacie: 1, medicament: 1 }, { unique: true });

const StoreItem = mongoose.models.StoreItem || mongoose.model('StoreItem', StoreItemSchema);
export default StoreItem;
