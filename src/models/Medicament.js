import mongoose from 'mongoose';

const MedicamentSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    dci: { type: String, trim: true, default: '' }, // Dénomination commune internationale
    description: { type: String, default: '' },
    forme: {
      type: String,
      enum: ['comprime', 'sirop', 'injection', 'gelule', 'pommade', 'autre'],
      default: 'comprime',
    },
    dosage: { type: String, default: '' },
    categorie: { type: String, default: '' },
    specialites: [{ type: String }], // ex: ['sevrage_alcool', 'sevrage_opiacees']
    ordonnanceRequise: { type: Boolean, default: true },
    image: { type: String, default: '' },
    actif: { type: Boolean, default: true },
    creePar: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

MedicamentSchema.index({ nom: 'text', dci: 'text', categorie: 'text' });

const Medicament = mongoose.models.Medicament || mongoose.model('Medicament', MedicamentSchema);
export default Medicament;
