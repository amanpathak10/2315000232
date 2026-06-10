import express from 'express';
import * as controller from '../controllers/notificationsController.js';

const router = express.Router();

router.get('/', controller.getNotifications);
router.get('/priority', controller.getPriorityNotifications);
router.get('/filter', controller.getFilteredNotifications);
router.get('/:id', controller.getNotificationById);

export default router;
