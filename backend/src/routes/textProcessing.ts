import { Router, Request, Response } from 'express';
import { getEnabledRules } from '../services/rulesService';
import { processText } from '../services/textProcessingService';
import { validateTextBody } from '../middlewares/textValidationMiddleware';

const router = Router();

router.post('/', validateTextBody, async (req: Request, res: Response) => {
  const { text } = req.body;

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
