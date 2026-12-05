import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ROLES = ['patient', 'expert', 'centre', 'pharmacie', 'admin', 'partenaire', 'gouvernement'];

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
      select: false, // Ne pas renvoyer le password par défaut
    },
    nom: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    prenom: {
      type: String,
      trim: true,
      default: '',
    },
    telephone: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ROLES,
      default: 'patient',
    },
    // Champs spécifiques à certains rôles (optionnels, remplis plus tard)
    avatar: { type: String, default: '' },
    emailVerifie: { type: Boolean, default: false },
    actif: { type: Boolean, default: true },
    // Pour les centres et pharmacies
    adresse: { type: String, default: '' },
    localisation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
  },
  { timestamps: true }
);

// Index géospatial pour les centres/pharmacies
UserSchema.index({ localisation: '2dsphere' });

// Hacher le mot de passe avant sauvegarde (Mongoose 9 : async, sans next)
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
// Méthode pour comparer les mots de passe
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Éviter la recompilation du modèle en développement
const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;
export { ROLES };