import { useState, useEffect } from 'react';
import { requestNotificationPermission, subscribeUser, sendTestNotification, checkExistingSubscription } from './lib/push-notifications';

function App() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const initializeNotifications = async () => {
      if ('Notification' in window) {
        setPermission(Notification.permission);

        // Check if already subscribed
        const subscribed = await checkExistingSubscription();
        setIsSubscribed(subscribed);

        // Auto-subscribe if permission granted but not subscribed
        if (Notification.permission === 'granted' && !subscribed) {
          const resubscribed = await subscribeUser();
          setIsSubscribed(resubscribed);
          if (resubscribed) {
            setMessage('✅ Automatically restored subscription');
            setTimeout(() => setMessage(''), 3000);
          }
        }
      }
    };

    initializeNotifications();
  }, []);

  const handleEnableNotifications = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const granted = await requestNotificationPermission();
      setPermission(Notification.permission);
      
      if (granted) {
        const subscribed = await subscribeUser();
        setIsSubscribed(subscribed);
        setMessage(subscribed ? '✅ Subscribed successfully!' : '❌ Subscription failed');
      } else {
        setMessage('❌ Permission denied');
      }
    } catch (error) {
      setMessage('❌ Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendTest = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      await sendTestNotification();
      setMessage('✅ Test notification sent!');
    } catch (error) {
      setMessage('❌ Failed to send: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Push Notifications
          </h1>
          <p className="text-gray-600 mb-6">Vite React Client</p>

          <div className="space-y-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-purple-900">
                Permission Status: <span className="text-purple-600">{permission}</span>
              </p>
              <p className="text-sm font-semibold text-purple-900 mt-2">
                Subscription Status: <span className="text-purple-600">{isSubscribed ? 'Subscribed' : 'Not Subscribed'}</span>
              </p>
            </div>

            {message && (
              <div className={`rounded-lg p-4 ${message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                {message}
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleEnableNotifications}
                disabled={loading || permission === 'granted'}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                {loading ? 'Processing...' : 'Enable Notifications'}
              </button>

              <button
                onClick={handleSendTest}
                disabled={loading || !isSubscribed}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                {loading ? 'Sending...' : 'Send Test Notification'}
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700">
              <h3 className="font-semibold mb-2">How it works:</h3>
              <ol className="list-decimal list-inside space-y-1">
                <li>Click "Enable Notifications" to request permission</li>
                <li>Allow notifications in your browser</li>
                <li>Click "Send Test Notification" to receive a test push</li>
                <li>You'll see the notification even with the tab closed!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
