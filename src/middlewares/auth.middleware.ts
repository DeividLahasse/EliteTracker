import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { User } from '../@types/user.types.js';

export function authMiddleware(request: Request, response: Response, next: NextFunction) {
  const authToken = request.headers.authorization;

  if (!authToken) {
    return response.status(401).json({ message: 'Token not provided' });
  }

  const [, token] = authToken.split(' ');

  if (!token) {
    return response.status(401).json({ message: 'Token malformed' });
  }

  try {
    jwt.verify(token, String(process.env.JWT_SECRET), (err, decoded) => {
      if (err) {
        throw new Error();
        
      }

      request.user = decoded as User;
      return next();
    });
  } catch {
    return response.status(401).json({ message: 'Token is inválid' });
  }
}
