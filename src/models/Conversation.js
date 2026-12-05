import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['patient', 'expert'], required: true },
    contenu: { type: String, required: true, trim: true, maxlength: 2000 },
    lu: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ConversationSchema = new mongoose.Schema(
  {
    expert: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    messages: { type: [MessageSchema], default: [] },
    derniereActivite: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

// Une seule conversation par paire (expert, patient)
ConversationSchema.index({ expert: 1, patient: 1 }, { unique: true });

const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
export default Conversation;
