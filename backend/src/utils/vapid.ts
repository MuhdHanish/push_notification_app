import webpush from 'web-push';
import fs from 'fs';
import path from 'path';

// Generate VAPID keys
const vapidKeys = webpush.generateVAPIDKeys();

console.log('\n📧 VAPID Keys Generated!\n');
console.log('Add these to your .env file:\n');
console.log(`VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`);
console.log(`VAPID_SUBJECT=mailto:your-email@example.com\n`);

// Save keys to file
const keysDir = path.join(__dirname, '../../keys');
if (!fs.existsSync(keysDir)) {
  fs.mkdirSync(keysDir, { recursive: true });
}

fs.writeFileSync(
  path.join(keysDir, 'vapid-keys.json'),
  JSON.stringify(vapidKeys, null, 2)
);

console.log('Keys also saved to: keys/vapid-keys.json\n');
