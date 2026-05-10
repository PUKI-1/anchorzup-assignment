import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rulesRouter from './routes/rules';
import textProcessingRouter from './routes/textProcessing';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/rules', rulesRouter);
app.use('/api/process', textProcessingRouter);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
