import express from 'express';
import notificationsRouter from './routes/notifications.js';
import { requestLogger } from './middleware/loggingMiddleware.js';

const app = express();
app.use(express.json());
app.use(requestLogger);

app.use('/notifications', notificationsRouter);

app.use((err, req, res, next) => {
  console.error(err?.stack || err);
  res.status(err.status || 500).json({ error: err.message || 'internal error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`notification_app_be listening on ${PORT}`));
