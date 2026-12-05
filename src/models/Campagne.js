import mongoose from 'mongoose';

const TYPES = ['communication', 'recrutement'];
const STATUTS = ['brouillon', 'publiee', 'terminee'];
const CIBLES = ['tous_patients', 'patients_du_centre', 'patients_programme'];

const CampagneSchema = new mongoose.Schema(
  {
    centre: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: TYPES, required: true, index: true },
    titre: { type: String, required: true, trim: true, maxlength: 150 },
    contenu: { type: String, required: true, trim: true, maxlength: 3000 },
    statut: { type: String, enum: STATUTS, default: 'brouillon', index: true },
    dateDebut: { type: Date, default: null },
    dateFin: { type: Date, default: null },

    // Communication
    cible: { type: String, enum: CIBLES, default: 'tous_patients' },
    programmeCible: { type: mongoose.Schema.Types.ObjectId, ref: 'Programme', default: null },

    // Recrutement
    programme: { type: mongoose.Schema.Types.ObjectId, ref: 'Programme', default: null },
    lieu: { type: String, default: '', trim: true },
    dateEvenement: { type: Date, default: null },

    // Publication stats
    publieeLe: { type: Date, default: null },
    destinataires: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CampagneSchema.index({ centre: 1, statut: 1 });

const Campagne = mongoose.models.Campagne || mongoose.model('Campagne', CampagneSchema);
export default Campagne;
export { TYPES as CAMPAGNE_TYPES, STATUTS as CAMPAGNE_STATUTS, CIBLES as CAMPAGNE_CIBLES };
