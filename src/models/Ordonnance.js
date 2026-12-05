import mongoose from 'mongoose';

const STATUTS = ['emise', 'validee', 'delivree', 'annulee'];


const ExerciceSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    frequence: { type: String, default: '', trim: true },
    duree: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const LigneOrdonnanceSchema = new mongoose.Schema(
  {
    medicament: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    duree: { type: String, required: true, trim: true },
    instructions: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const OrdonnanceSchema = new mongoose.Schema(
  {
    consultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
      default: null,
      index: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pharmacie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    lignes: { type: [LigneOrdonnanceSchema], default: [] },
    exercices: { type: [ExerciceSchema], default: [] },
    notes: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'emise',
      index: true,
    },
    dateValidation: { type: Date, default: null },
    dateDelivrance: { type: Date, default: null },
  },
  { timestamps: true }
);

const Ordonnance =
  mongoose.models.Ordonnance ||
  mongoose.model('Ordonnance', OrdonnanceSchema);

export default Ordonnance;
export { STATUTS as ORDONNANCE_STATUTS };