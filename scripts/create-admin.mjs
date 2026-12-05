import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';


const MONGODB_URI = process.env.MONGODB_URI;

async function createAdmin() {
  await mongoose.connect(MONGODB_URI);

  const UserSchema = new mongoose.Schema({
    email: String,
    password: String,
    nom: String,
    prenom: String,
    role: String,
    actif: { type: Boolean, default: true },
  }, { timestamps: true });

  const User = mongoose.models.User || mongoose.model('User', UserSchema);

  const email = 'admin@sevrageplus.cm';
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin existe déjà');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash('Admin123!', 10);
  await User.create({
    email,
    password: hashedPassword,
    nom: 'Admin',
    prenom: 'Super',
    role: 'admin',
  });

  console.log('✅ Admin créé :');
  console.log('   Email: admin@sevrageplus.cm');
  console.log('   Mot de passe: Admin123!');
  process.exit(0);
}

createAdmin().catch((e) => {
  console.error(e);
  process.exit(1);
});