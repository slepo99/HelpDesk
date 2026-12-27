import { UserRole } from '../../generated/prisma/enums.js';

declare global {
  namespace Express {
    interface User {
      id: string;
      role: UserRole;
    }

    interface Request {
      user: User;
    }
  }
}

export {};