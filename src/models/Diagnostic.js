import mongoose from 'mongoose';

const DiagnosticSchema = new mongoose.Schema(
  {
    expert: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    symptomes: { type: [String], default: [] },
    antecedents: { type: String, default: '', maxlength: 3000 },
    evaluation: { type: String, default: '', maxlength: 3000 },
    conclusion: { type: String, default: '', maxlength: 3000 },
    gravite: { type: String, enum: ['faible', 'moderee', 'elevee'], default: 'faible' },
  },
  { timestamps: true }
);

// Un diagnostic "actif" par paire — mis à jour au fil des consultations
DiagnosticSchema.index({ expert: 1, patient: 1 }, { unique: true });

const Diagnostic = mongoose.models.Diagnostic || mongoose.model('Diagnostic', DiagnosticSchema);
export default Diagnostic;
