import * as service from '../services/notificationService.js';

export async function getNotifications(req, res, next) {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const data = await service.fetchNotifications({ page: Number(page), limit: Number(limit), type });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getPriorityNotifications(req, res, next) {
  try {
    const top = Number(req.query.top) || 10;
    const type = req.query.type;
    const data = await service.getTopPriority({ top, type });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getFilteredNotifications(req, res, next) {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const data = await service.fetchNotifications({ page: Number(page), limit: Number(limit), type });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getNotificationById(req, res, next) {
  try {
    const id = req.params.id;
    const data = await service.fetchNotificationById(id);
    if (!data) return res.status(404).json({ error: 'not found' });
    res.json(data);
  } catch (err) { next(err); }
}
