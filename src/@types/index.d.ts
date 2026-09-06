import 'express';
import type { User } from './user.types.js';

declare global {
  namespace Express {
    export interface Request {
      user?: User;
    }
  }
}
