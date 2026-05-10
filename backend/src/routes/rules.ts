import { Router, Request, Response } from 'express';
import { getAllRules, createRule, toggleRule, deleteRule } from '../services/rulesService';

const router = Router();

const VALID_MATCH_TYPES = ['contains', 'startsWith', 'exact'];
const VALID_ACTION_TYPES = ['highlight', 'tooltip'];

router.get('/', async (_req: Request, res: Response) => {
  try {
    const rules = await getAllRules();
    res.json(rules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch rules' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { keyword, matchType, actionType, color, tooltipText } = req.body;

  if (!keyword?.trim() || !matchType || !actionType) {
    return res.status(400).json({ error: 'keyword, matchType, and actionType are required' });
  }
  if (!VALID_MATCH_TYPES.includes(matchType)) {
    return res.status(400).json({ error: `matchType must be one of: ${VALID_MATCH_TYPES.join(', ')}` });
  }
  if (!VALID_ACTION_TYPES.includes(actionType)) {
    return res.status(400).json({ error: `actionType must be one of: ${VALID_ACTION_TYPES.join(', ')}` });
  }

  try {
    const rule = await createRule({
      keyword: keyword.trim(),
      matchType,
      actionType,
      color: actionType === 'highlight' ? color : undefined,
      tooltipText: actionType === 'tooltip' ? tooltipText : undefined,
      isEnabled: true,
    });
    res.status(201).json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create rule' });
  }
});

router.patch('/:id/toggle', async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

  try {
    const rule = await toggleRule(id);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to toggle rule' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

  try {
    const deleted = await deleteRule(id);
    if (!deleted) return res.status(404).json({ error: 'Rule not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete rule' });
  }
});

export default router;
