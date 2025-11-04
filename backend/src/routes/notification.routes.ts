import { Router } from 'express';
import {
    subscribeUser,
    sendNotification,
    sendNotificationToAll,
    getVapidPublicKey
} from '../controllers/notification.controller';

const router = Router();

router.get('/vapid-public-key', getVapidPublicKey);
router.post('/subscribe', subscribeUser);
router.post('/send', sendNotification);
router.post('/send-all', sendNotificationToAll);

export default router;