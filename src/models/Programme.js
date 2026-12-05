import mongoose from 'mongoose';

const STATUTS = ['brouillon', 'publie', 'archive'];

const ProgrammeSchema = new mongoose.Schema(
  {
    centre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    titre: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
      trim: true,
      maxlength: 2000,
    },
    dureeJours: {
      type: Number,
      required: true,
      min: 1,
      max: 365,
    },
    capacite: {
      type: Number,
      required: true,
      min: 1,
      max: 500,
    },
    prix: {
      type: Number,
      default: 0,
      min: 0,
    },
    typeAccompagnement: {
      type: String,
      enum: ['residentiel', 'ambulatoire', 'mixte'],
      default: 'residentiel',
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'publie',
      index: true,
    },
    image: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

ProgrammeSchema.index({ centre: 1, statut: 1 });

const Programme =
  mongoose.models.Programme || mongoose.model('Programme', ProgrammeSchema);

export default Programme;
export { STATUTS };