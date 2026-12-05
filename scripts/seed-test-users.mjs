import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI;

const UserSchema = new mongoose.Schema({
  email: String,
  password: String,
  nom: String,
  prenom: String,
  role: String,
  actif: { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  const hash = await bcrypt.hash('Test123!', 10);

  const users = [
    { email: 'patient1@test.cm', nom: 'Mbarga', prenom: 'Alice', role: 'patient' },
    { email: 'patient2@test.cm', nom: 'Nkoulou', prenom: 'Boris', role: 'patient' },
    { email: 'expert1@test.cm', nom: 'Fouda', prenom: 'Dr. Serge', role: 'expert' },
    { email: 'expert2@test.cm', nom: 'Ateba', prenom: 'Dr. Marie', role: 'expert' },
    { email: 'centre1@test.cm', nom: 'Centre Espoir', prenom: 'Yaoundé', role: 'centre' },
    { email: 'pharma1@test.cm', nom: 'Pharmacie du Centre', prenom: 'Douala', role: 'pharmacie' },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create({ ...u, password: hash });
      console.log('✅', u.email);
    } else {
      console.log('⏭️  already exists:', u.email);
    }
  }
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
