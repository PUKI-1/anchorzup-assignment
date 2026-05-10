import { Request, Response, NextFunction } from 'express';

export function validateTextBody(req: Request, res: Response, next: NextFunction) {
  if (typeof req.body.text !== 'string')
    return res.status(400).json({ error: 'text must be a string' });
  next();
}
