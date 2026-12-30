import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { hashPassword } from '../src/services/token.service.js';

async function run() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('Cannot create super admin without a valid MONGODB_URI.');
    process.exit(1);
  }

  const rl = readline.createInterface({ input, output });
  try {
    const name = (await rl.question('Full Name: ')).trim();
    const email = (await rl.question('Email: ')).trim().toLowerCase();
    const password = (await rl.question('Password (min 8 chars): ')).trim();

    if (!name || !email.includes('@') || password.length < 8) {
      console.error('Invalid input. Valid name, email, and password (min 8 chars) are required.');
      process.exit(1);
    }

    const passwordHash = await hashPassword(password);
    const existing = await User.findOne({ email });
    if (existing) {
      existing.name = name;
      existing.passwordHash = passwordHash;
      existing.role = 'SUPER_ADMIN';
      existing.emailVerified = true;
      existing.accountStatus = 'ACTIVE';
      await existing.save();
      console.log(`Promoted and updated existing user ${email} as SUPER_ADMIN.`);
    } else {
      await User.create({
        name,
        email,
        passwordHash,
        role: 'SUPER_ADMIN',
        emailVerified: true,
        accountStatus: 'ACTIVE',
        termsAcceptedAt: new Date(),
        termsVersion: '1.0',
      });
      console.log(`Created SUPER_ADMIN account for ${email}.`);
    }

    console.log('\nNext steps:');
    console.log(`1. Sign in at: ${env.APP_URL}/login`);
    console.log('2. Enroll in mandatory TOTP MFA at: /dashboard/security');
    console.log('3. Open Admin Console at: /admin');
  } finally {
    rl.close();
    await disconnectDatabase();
  }
}

run();
