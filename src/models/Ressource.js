import mongoose from 'mongoose';

const TYPES = ['article', 'video', 'temoignage'];
const STATUTS = ['en_attente', 'brouillon', 'publie', 'archive', 'refuse'];

const RessourceSchema = new mongoose.Schema(
  {
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    soumisParPatient: {
      type: Boolean,
      default: false,
      index: true,
    },
    valideParExpert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    motifRefus: {
      type: String,
      default: '',
      maxlength: 500,
    },
    titre: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      maxlength: 200,
    },
    contenu: {
      type: String,
      required: [true, 'Le contenu est requis'],
      maxlength: 10000,
    },
    type: {
      type: String,
      enum: TYPES,
      default: 'article',
    },
    urlVideo: { type: String, default: '' },
    imageCouverture: { type: String, default: '' },
    tags: { type: [String], default: [] },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'en_attente',
      index: true,
    },
    vues: { type: Number, default: 0 },
  },
  { timestamps: true }
);

RessourceSchema.index({ statut: 1, type: 1 });
RessourceSchema.index({ soumisParPatient: 1, statut: 1 });

const Ressource =
  mongoose.models.Ressource || mongoose.model('Ressource', RessourceSchema);

export default Ressource;
export { TYPES as RESSOURCE_TYPES, STATUTS as RESSOURCE_STATUTS };