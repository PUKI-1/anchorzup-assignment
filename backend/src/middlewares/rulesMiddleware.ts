import { Request, Response, NextFunction } from 'express';

const VALID_MATCH_TYPES = ['contains', 'startsWith', 'exact'];
const VALID_ACTION_TYPES = ['highlight', 'tooltip'];

export function validateId(req: Request, res: Response, next: NextFunction) {
  if (isNaN(parseInt(req.params.id)))
    return res.status(400).json({ error: 'Invalid id' });
  next();
}

export function validateRule(req: Request, res: Response, next: NextFunction) {
  const { keyword, matchType, actionType } = req.body;
  if (!keyword?.trim() || !matchType || !actionType)
    return res.status(400).json({ error: 'keyword, matchType, and actionType are required' });
  if (!VALID_MATCH_TYPES.includes(matchType))
    return res.status(400).json({ error: `matchType must be one of: ${VALID_MATCH_TYPES.join(', ')}` });
  if (!VALID_ACTION_TYPES.includes(actionType))
    return res.status(400).json({ error: `actionType must be one of: ${VALID_ACTION_TYPES.join(', ')}` });
  next();
}
