"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    const login = process.env.ADMIN_LOGIN || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'adminadmin';
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const passwordHash = await bcrypt_1.default.hash(password, 10);
    const existing = await prisma.user.findUnique({ where: { login } });
    if (existing) {
        console.log(`[seed] Admin already exists: ${login}`);
        return;
    }
    const admin = await prisma.user.create({
        data: {
            role: client_1.Role.admin,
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
//# sourceMappingURL=seed.js.map