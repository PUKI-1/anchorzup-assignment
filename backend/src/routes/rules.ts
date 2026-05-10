import { Router, Request, Response } from 'express';
import { getAllRules, createRule, toggleRule, deleteRule } from '../services/rulesService';
import { validateId, validateRule } from '../middlewares/rulesMiddleware';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const rules = await getAllRules();
    res.json(rules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch rules' });
  }
});

router.post('/', validateRule, async (req: Request, res: Response) => {
  const { keyword, matchType, actionType, color, tooltipText } = req.body;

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

router.patch('/:id/toggle', validateId, async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  try {
    const rule = await toggleRule(id);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to toggle rule' });
  }
});

router.delete('/:id', validateId, async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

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
