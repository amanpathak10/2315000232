import { Log } from '../../../logging_middleware/index.js';

export async function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', async () => {
    const elapsed = Date.now() - start;
    await Log('backend', 'info', 'notification_be', `${req.method} ${req.originalUrl} ${res.statusCode} ${elapsed}ms`);
  });
  next();
}
