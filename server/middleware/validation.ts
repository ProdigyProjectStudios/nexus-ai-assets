import { Request, Response, NextFunction } from 'express';

// TODO: Add request validation middleware helpers
export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Implement validation logic
    next();
  };
};
