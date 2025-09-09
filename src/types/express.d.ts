import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface User {
      userId: number;
      email: string;
      role: Role;
      companyId: number;
      employeeId: number;
    }

    interface Request {
      user: User;
    }
  }
}
