import mongoose from 'mongoose';

const CarnetSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    // Antécédents et informations de base
    antecedents: {
      type: String,
      maxlength: 2000,
      default: '',
    },
    allergies: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    traitementsEnCours: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    groupeSanguin: {
      type: String,
      enum: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: '',
    },
    // Substance et addiction
    substancePrincipale: {
      type: String,
      maxlength: 200,
      default: '',
    },
    niveauAddiction: {
      type: String,
      enum: ['', 'leger', 'modere', 'severe'],
      default: '',
    },
    dateDebutSevrage: {
      type: Date,
      default: null,
    },
    // Contacts d'urgence
    contactUrgenceNom: {
      type: String,
      maxlength: 200,
      default: '',
    },
    contactUrgenceTelephone: {
      type: String,
      maxlength: 30,
      default: '',
    },
    contactUrgenceRelation: {
      type: String,
      maxlength: 100,
      default: '',
    },
    // Consentements
    consentementPartageExperts: {
      type: Boolean,
      default: false,
    },
    consentementPartageCentres: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Carnet = mongoose.models.Carnet || mongoose.model('Carnet', CarnetSchema);

export default Carnet;