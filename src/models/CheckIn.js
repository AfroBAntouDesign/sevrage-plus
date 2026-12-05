import mongoose from 'mongoose';

const CheckInSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    humeur: {
      type: Number,
      min: 1,
      max: 10,
      required: [true, "L'humeur est requise (1-10)"],
    },
    niveauEnvie: {
      type: Number,
      min: 0,
      max: 10,
      required: [true, "Le niveau d'envie est requis (0-10)"],
    },
    rechute: {
      type: Boolean,
      default: false,
    },
    note: {
      type: String,
      maxlength: 500,
      default: '',
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Un patient ne peut faire qu'un check-in par jour
CheckInSchema.index({ patient: 1, date: -1 });

const CheckIn = mongoose.models.CheckIn || mongoose.model('CheckIn', CheckInSchema);

export default CheckIn;