import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const login = process.env.ADMIN_LOGIN || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'adminadmin';
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';

  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await prisma.user.findUnique({ where: { login } });
  if (existing) {
    console.log(`[seed] Admin already exists: ${login}`);
    return;
  }

  const admin = await prisma.user.create({
    data: {
      role: Role.admin,
      login,
      password_hash: passwordHash,
      first_name: 'System',
      last_name: 'Administrator',
      middle_name: null,
      email,
      phone_number: null,
    },
  });

  console.log(`[seed] Admin created: ${admin.login} (${admin.email})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
