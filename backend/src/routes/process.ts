import { Router, Request, Response } from 'express';
import { getEnabledRules } from '../services/rulesService';
import { processText } from '../services/textProcessingService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { text } = req.body;

  if (typeof text !== 'string') {
    return res.status(400).json({ error: 'text must be a string' });
  }

  try {
    const rules = await getEnabledRules();
    const segments = processText(text, rules);
    res.json({ segments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to process text' });
  }
});

export default router;
