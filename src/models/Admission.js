import mongoose from 'mongoose';

const STATUTS = ['en_attente', 'acceptee', 'refusee', 'annulee', 'terminee'];

const AdmissionSchema = new mongoose.Schema(
  {
    programme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Programme',
      required: true,
      index: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    centre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'en_attente',
      index: true,
    },
    messagePatient: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    reponseCentre: {
      type: String,
      maxlength: 1000,
      default: '',
    },
  },
  { timestamps: true }
);

// Un patient ne peut postuler qu'une fois par programme
AdmissionSchema.index({ programme: 1, patient: 1 }, { unique: true });

const Admission =
  mongoose.models.Admission || mongoose.model('Admission', AdmissionSchema);

export default Admission;
export { STATUTS as ADMISSION_STATUTS };