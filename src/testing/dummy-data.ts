import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seedDummyData() {
  const saltRounds = 10;

  // 1. Users
  const superadminUser = await prisma.user.create({
    data: {
      name: 'SuperAdmin',
      email: 'superadmin.itho@gmail.com',
      address: 'Jl. Gatot Subroto No. 1, Jakarta Pusat',
      role: Role.SUPERADMIN,
      contactNumber: '081234567890',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/admin.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin Itho',
      email: 'admin.itho@gmail.com',
      address: 'Jl. Gatot Subroto No. 1, Jakarta Pusat',
      role: Role.ADMIN,
      contactNumber: '081234567890',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/admin.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });

  const hrUser = await prisma.user.create({
    data: {
      name: 'HR Itho',
      email: 'hr.itho@gmail.com',
      address: 'Jl. HR Rasuna Said, Jakarta Selatan',
      role: Role.HR,
      contactNumber: '081234567891',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/hr.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });

  const financeUser = await prisma.user.create({
    data: {
      name: 'Finance Itho',
      email: 'finance.itho@gmail.com',
      address: 'Jl. M.H. Thamrin, Jakarta Pusat',
      role: Role.FINANCE,
      contactNumber: '081234567892',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/finance.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });

  const employee1User = await prisma.user.create({
    data: {
      name: 'Employee 1',
      email: 'employee1.itho@gmail.com',
      address: 'Jl. Kebon Sirih, Jakarta Pusat',
      role: Role.EMPLOYEE,
      contactNumber: '081234567893',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/budi.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });

  const employee2User = await prisma.user.create({
    data: {
      name: 'Employee 2',
      email: 'employee2.itho@gmail.com',
      address: 'Jl. Merdeka, Jakarta Pusat',
      role: Role.EMPLOYEE,
      contactNumber: '081234567894',
      passwordHash: await bcrypt.hash('password123', saltRounds),
      imgProfile: 'https://example.com/siti.jpg',
      companyId: 1, // Assuming company with ID 1 exists
    },
  });
}

export { seedDummyData };
