import mongoose from 'mongoose';

const TYPES = ['consultation', 'diagnostic', 'note', 'examen', 'vaccination'];

const EntreeCarnetSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: TYPES,
      default: 'note',
    },
    titre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    contenu: {
      type: String,
      required: true,
      maxlength: 3000,
    },
    dateEntree: {
      type: Date,
      default: Date.now,
      index: true,
    },
    consultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
      default: null,
    },
    visibleParPatient: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

EntreeCarnetSchema.index({ patient: 1, dateEntree: -1 });

const EntreeCarnet =
  mongoose.models.EntreeCarnet ||
  mongoose.model('EntreeCarnet', EntreeCarnetSchema);

export default EntreeCarnet;
export { TYPES as ENTRÉE_TYPES };