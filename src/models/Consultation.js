import mongoose from 'mongoose';

const STATUTS = ['demandee', 'confirmee', 'en_cours', 'terminee', 'annulee'];
const TYPES = ['video', 'chat', 'presentiel'];


const ConsultationSchema = new mongoose.Schema(
  {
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
    dateHeure: {
      type: Date,
      required: [true, 'La date et l\'heure sont requises'],
      index: true,
    },
    duree: {
      type: Number,
      default: 30, // minutes
    },
    type: {
      type: String,
      enum: TYPES,
      default: 'video',
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'demandee',
      index: true,
    },
    motif: {
      type: String,
      required: [true, 'Le motif est requis'],
      maxlength: 500,
      trim: true,
    },
    notesExpert: {
      type: String,
      maxlength: 2000,
      default: '',
    },
    compteRendu: {
      type: String,
      maxlength: 2000,
      default: '',
    },
    lienVideo: {
      type: String,
      default: '',
    },
    prix: {
      type: Number,
      default: 0,
    },
    paiementStatut: {
      type: String,
      enum: ['en_attente', 'paye', 'rembourse'],
      default: 'en_attente',
    },
  },
  { timestamps: true }
);

// Un expert ne peut pas avoir 2 consultations au même créneau
ConsultationSchema.index({ expert: 1, dateHeure: 1 });

const Consultation =
  mongoose.models.Consultation ||
  mongoose.model('Consultation', ConsultationSchema);

export default Consultation;
export { STATUTS, TYPES };