import { Request, Response } from 'express';
import webpush from 'web-push';

// Store subscriptions in memory (use a database in production)
const subscriptions: webpush.PushSubscription[] = [];

// Lazy initialization flag
let isVapidConfigured = false;

// Configure web-push with VAPID keys (lazy initialization)
function ensureVapidConfigured() {
  if (!isVapidConfigured) {
    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
    const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:example@example.com';

    if (!vapidPublicKey || !vapidPrivateKey) {
      throw new Error('VAPID keys not configured. Please check your .env file.');
    }

    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
    isVapidConfigured = true;
  }
}

function getPublicKey(): string {
  ensureVapidConfigured();
  return process.env.VAPID_PUBLIC_KEY!;
}

export const getVapidPublicKey = (req: Request, res: Response) => {
  res.json({ publicKey: getPublicKey() });
};

export const subscribeUser = (req: Request, res: Response) => {
  const subscription = req.body;

  // Check if subscription already exists
  const exists = subscriptions.some(
    sub => JSON.stringify(sub) === JSON.stringify(subscription)
  );

  if (!exists) {
    subscriptions.push(subscription);
  }

  res.status(201).json({
    message: 'Subscription added successfully',
    totalSubscriptions: subscriptions.length
  });
};

export const sendNotification = async (req: Request, res: Response) => {
  ensureVapidConfigured();

  const { title, body, icon, badge, data } = req.body;

  if (subscriptions.length === 0) {
    return res.status(400).json({ error: 'No subscriptions available' });
  }

  const payloadData: any = {
    title: title || 'Test Notification',
    body: body || 'This is a test push notification',
    data: data || { url: '/' }
  };

  // Only include icon/badge if provided
  if (icon) payloadData.icon = icon;
  if (badge) payloadData.badge = badge;

  const payload = JSON.stringify(payloadData);

  try {
    // Send to the most recent subscription
    const subscription = subscriptions[subscriptions.length - 1];
    await webpush.sendNotification(subscription, payload);

    res.json({
      message: 'Notification sent successfully',
      sentTo: 1
    });
  } catch (error: any) {
    console.error('Error sending notification:', error);
    res.status(500).json({
      error: 'Failed to send notification',
      details: error.message
    });
  }
};

export const sendNotificationToAll = async (req: Request, res: Response) => {
  ensureVapidConfigured();

  const { title, body, icon, badge, data } = req.body;

  if (subscriptions.length === 0) {
    return res.status(400).json({ error: 'No subscriptions available' });
  }

  const payloadData: any = {
    title: title || 'Broadcast Notification',
    body: body || 'This notification was sent to all subscribers',
    data: data || { url: '/' }
  };

  // Only include icon/badge if provided
  if (icon) payloadData.icon = icon;
  if (badge) payloadData.badge = badge;

  const payload = JSON.stringify(payloadData);

  const results = await Promise.allSettled(
    subscriptions.map(subscription =>
      webpush.sendNotification(subscription, payload)
    )
  );

  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;

  res.json({
    message: 'Broadcast completed',
    totalSubscriptions: subscriptions.length,
    successful,
    failed
  });
};
