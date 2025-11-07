/**
 * Push Notification Service
 * Handles browser push notifications for chat messages
 */

// Check if browser supports notifications
const isNotificationSupported = () => {
  try {
    console.log('[NOTIFICATION-DEBUG] Checking if notifications are supported');
    const isSupported = typeof window !== 'undefined' && 'Notification' in window;
    console.log(`[NOTIFICATION-DEBUG] Notifications supported: ${isSupported}`);
    return isSupported;
  } catch (e) {
    console.error('[NOTIFICATION-DEBUG] Error checking notification support:', e);
    return false;
  }
};

// Check if DOM is ready
const isDOMReady = () => {
  try {
    console.log('[NOTIFICATION-DEBUG] Checking if DOM is ready');
    const isReady = typeof document !== 'undefined' && document.readyState === 'complete';
    console.log(`[NOTIFICATION-DEBUG] DOM ready: ${isReady}`);
    return isReady;
  } catch (e) {
    console.error('[NOTIFICATION-DEBUG] Error checking DOM ready state:', e);
    return false;
  }
};

/**
 * NotificationManager Class
 * Centralized manager for handling notification state and processing
 */
class NotificationManager {
  private static instance: NotificationManager;
  private processedIds: Set<string> = new Set<string>();
  private disableNotifications: boolean = false;
  private loadOperation: string | null = null;
  private lastLoadTimestamp: number = 0;
  private activeNotifications: Map<string, Notification> = new Map();
  private notificationQueue: Array<{ sender: any, message: string, conversationId: string }> = [];
  private processingQueue: boolean = false;

  private constructor() { }

  public static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  public disable(): void {
    this.disableNotifications = true;
    this.lastLoadTimestamp = Date.now();
    console.log(`[NotificationManager] ⛔ Notifications disabled at ${new Date().toISOString()}`);
  }

  public enable(): void {
    const delay = 2500; // Wait 2.5s before re-enabling
    setTimeout(() => {
      this.disableNotifications = false;
      this.loadOperation = null;
      console.log(`[NotificationManager] ✅ Notifications re-enabled at ${new Date().toISOString()}`);
      this.processQueue();
    }, delay);
  }

  public markAsProcessed(ids: string[]): void {
    let newCount = 0;
    ids.forEach(id => {
      if (!this.processedIds.has(id)) {
        this.processedIds.add(id);
        newCount++;
      }
    });
    if (newCount > 0) {
      console.log(`[NotificationManager] 🔄 Marked ${newCount} messages as processed`);
    }
  }

  public canNotify(): boolean {
    // Return false if any condition prevents notifications
    if (this.disableNotifications) {
      console.log(`[NotificationManager] ⛔ No notifications - disable flag is set`);
      return false;
    }

    // If we loaded messages within the last 5 seconds, don't notify
    const timeSinceLastLoad = Date.now() - this.lastLoadTimestamp;
    if (timeSinceLastLoad < 5000) {
      console.log(`[NotificationManager] ⛔ No notifications - too soon after loading (${timeSinceLastLoad}ms)`);
      return false;
    }

    return true;
  }

  public hasProcessed(id: string): boolean {
    return this.processedIds.has(id);
  }

  public queueNotification(sender: any, message: string, conversationId: string): void {
    // Add to queue for processing
    this.notificationQueue.push({ sender, message, conversationId });
    this.processQueue();
  }

  public clearNotificationsForConversation(conversationId: string): void {
    // Close any active notifications for this conversation
    const notificationKeys = Array.from(this.activeNotifications.keys());
    notificationKeys.forEach(key => {
      if (key.includes(`chat-${conversationId}`)) {
        const notification = this.activeNotifications.get(key);
        if (notification) {
          console.log(`[NotificationManager] Closing notification for conversation ${conversationId}`);
          notification.close();
          this.activeNotifications.delete(key);
        }
      }
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processingQueue || this.disableNotifications || this.notificationQueue.length === 0) {
      return;
    }

    this.processingQueue = true;
    const item = this.notificationQueue.shift();

    if (item) {
      try {
        await sendChatNotification(item.sender, item.message, item.conversationId, true);
      } catch (error) {
        console.error('[NotificationManager] Error processing notification queue:', error);
      }
    }

    this.processingQueue = false;

    // Process next item if available
    if (this.notificationQueue.length > 0) {
      setTimeout(() => this.processQueue(), 200);
    }
  }

  public registerNotification(tag: string, notification: Notification): void {
    this.activeNotifications.set(tag, notification);
  }

  public removeNotification(tag: string): void {
    this.activeNotifications.delete(tag);
  }

  public getDebugInfo(): Record<string, any> {
    return {
      processedIdsCount: this.processedIds.size,
      disableFlag: this.disableNotifications,
      loadOperation: this.loadOperation,
      lastLoadTimestamp: this.lastLoadTimestamp,
      timeSinceLastLoad: Date.now() - this.lastLoadTimestamp,
      queueLength: this.notificationQueue.length,
      activeNotifications: this.activeNotifications.size
    };
  }
}

// Export singleton instance
export const notificationManager = typeof window !== 'undefined'
  ? NotificationManager.getInstance()
  : null;

// Request notification permission
export const requestNotificationPermission = async () => {
  try {
    console.log('[NOTIFICATION-DEBUG] Starting requestNotificationPermission');

    // Wait until DOM is ready and browser is available
    if (!isNotificationSupported()) {
      console.warn('[NOTIFICATION-DEBUG] Browser does not support notifications');
      return false;
    }

    console.log(`[NOTIFICATION-DEBUG] Current permission state: ${Notification.permission}`);

    if (Notification.permission === 'granted') {
      console.log('[NOTIFICATION-DEBUG] Notification permission already granted');
      return true;
    }

    if (Notification.permission !== 'denied') {
      console.log('[NOTIFICATION-DEBUG] Requesting notification permission');
      // Use the old callback API for older browsers
      if (typeof Notification.requestPermission === 'function') {
        try {
          console.log('[NOTIFICATION-DEBUG] Using Promise-based permission request');
          const permission = await Notification.requestPermission();
          console.log(`[NOTIFICATION-DEBUG] Permission response: ${permission}`);
          return permission === 'granted';
        } catch (e) {
          console.log('[NOTIFICATION-DEBUG] Using callback-based permission request fallback');
          // Fall back to callback pattern for older browsers
          return new Promise((resolve) => {
            Notification.requestPermission(function (permission) {
              console.log(`[NOTIFICATION-DEBUG] Permission response (callback): ${permission}`);
              resolve(permission === 'granted');
            });
          });
        }
      }
    }

    console.log('[NOTIFICATION-DEBUG] Notification permission was previously denied');
    return false;
  } catch (error) {
    console.error('[NOTIFICATION-DEBUG] Error requesting notification permission:', error);
    return false;
  }
};

// Check user notification preferences
const checkUserNotificationPreferences = async () => {
  try {
    console.log('[NOTIFICATION-DEBUG] Checking user notification preferences');
    // Default to true - only disable if we get a clear preference
    const response = await fetch('/api/users/notification-preferences', {
      credentials: 'include',
      headers: {
        'Cache-Control': 'no-cache'
      }
    });

    if (!response.ok) {
      console.warn('[NOTIFICATION-DEBUG] Could not retrieve notification preferences, defaulting to enabled');
      return true; // Default to notifications enabled
    }

    const preferences = await response.json();
    console.log('[NOTIFICATION-DEBUG] User notification preferences:', preferences);
    const enabled = preferences?.pushNotifications !== false;
    console.log(`[NOTIFICATION-DEBUG] Push notifications enabled: ${enabled}`);
    return enabled; // Default to true if property is missing
  } catch (error) {
    console.error('[NOTIFICATION-DEBUG] Error checking notification preferences:', error);
    return true; // Default to notifications enabled on error
  }
};

// Test notification function - can be called directly from console
export const testNotification = async () => {
  console.log('[NOTIFICATION-DEBUG] Testing notification...');
  const result = await sendChatNotification(
    {
      name: 'Test User',
      id: '1',
      photo: '/images/avatar.png'
    },
    'This is a test notification message that should appear right away!',
    '1'
  );
  console.log('[NOTIFICATION-DEBUG] Notification test result:', result);
  return result;
};

// Send a chat message notification
export const sendChatNotification = async (sender, message, conversationId, bypassQueue = false) => {
  try {
    console.log('[NOTIFICATION-DEBUG] Attempting to send notification with:', {
      sender: sender?.name || 'Unknown',
      messagePreview: message ? message.substring(0, 20) + '...' : 'No message content',
      conversationId: conversationId || 'Unknown',
      bypassQueue
    });

    // First, check if sender is blocked - do this before any other checks
    if (sender?.id) {
      try {
        const blockResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me/blocked/${sender.id}`, {
          credentials: 'include'
        });

        if (blockResponse.ok) {
          const blockStatus = await blockResponse.json();
          if (blockStatus.blocked) {
            console.log('[NOTIFICATION-DEBUG] Sender is blocked, skipping notification');
            return false;
          }
        }
      } catch (blockError) {
        console.error('[NOTIFICATION-DEBUG] Error checking block status:', blockError);
        // If we can't check block status, err on the side of not showing the notification
        return false;
      }
    }

    // Skip early if clearly not supported
    if (!isNotificationSupported()) {
      console.warn('[NOTIFICATION-DEBUG] Browser does not support notifications');
      return false;
    }

    // Check if window is visible or focused - don't notify if user is active
    if (typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus()) {
      console.log('[NOTIFICATION-DEBUG] Window is visible and focused, skipping notification');
      return false;
    }

    // If user is not active, use the notification manager queue unless bypassing
    if (!bypassQueue && notificationManager) {
      notificationManager.queueNotification(sender, message, conversationId);
      return true;
    }

    // Check if notification permission is granted - this is crucial
    console.log(`[NOTIFICATION-DEBUG] Current notification permission: ${Notification.permission}`);
    if (Notification.permission !== 'granted') {
      console.warn('[NOTIFICATION-DEBUG] Notification permission not granted');
      // Try to request permission on the fly
      const granted = await requestNotificationPermission();
      console.log(`[NOTIFICATION-DEBUG] Permission request result: ${granted}`);
      if (!granted) {
        return false;
      }
    }

    // Check user preferences (skip for now if we can't reach the API)
    console.log('[NOTIFICATION-DEBUG] Checking if notifications are enabled in user preferences');
    const notificationsEnabled = await checkUserNotificationPreferences();
    console.log(`[NOTIFICATION-DEBUG] User has notifications enabled: ${notificationsEnabled}`);
    if (!notificationsEnabled) {
      console.log('[NOTIFICATION-DEBUG] User has disabled push notifications');
      return false;
    }

    console.log('[NOTIFICATION-DEBUG] All checks passed, sending notification:', {
      sender: sender?.name || 'Unknown',
      messagePreview: message.substring(0, 30) + '...',
      conversationId
    });

    // If we don't have message content, use a default
    const messageContent = message || 'You have a new message';
    const truncatedMessage = messageContent.length > 60 ?
      messageContent.substring(0, 57) + '...' :
      messageContent;

    // Create notification tag that includes timestamp for uniqueness
    const notificationTag = `chat-${conversationId || 'unknown'}-${Date.now()}`;

    // Create the notification safely with fallbacks for all properties
    console.log('[NOTIFICATION-DEBUG] Creating Notification object');

    // Force a small delay to ensure notification is displayed (helps with browser throttling)
    await new Promise(resolve => setTimeout(resolve, 100));

    const notification = new Notification('New message from ' + (sender?.name || 'Someone'), {
      body: truncatedMessage,
      icon: sender?.photo || '/images/avatar.png',
      badge: '/favicon.ico', // Use favicon as fallback if badge not found
      tag: notificationTag,
      requireInteraction: false, // Changed to false so notification can auto-close
      silent: false, // Play sound
    });

    // Register with notification manager
    if (notificationManager) {
      notificationManager.registerNotification(notificationTag, notification);
    }

    // Set a timeout to close the notification after 10 seconds if the user doesn't interact with it
    const notificationTimeout = setTimeout(() => {
      console.log('[NOTIFICATION-DEBUG] Auto-closing notification after timeout');
      notification.close();
    }, 5000); // 5 seconds

    // Handle notification click - focus the window and open the conversation
    notification.onclick = function () {
      console.log('[NOTIFICATION-DEBUG] Notification clicked, navigating to conversation');
      clearTimeout(notificationTimeout); // Clear the auto-close timeout
      window.focus();

      // Navigate to the chat if needed
      if (window.location.pathname !== '/dashboard/messages') {
        console.log(`[NOTIFICATION-DEBUG] Navigating to messages with partner ${sender?.id}`);
        window.location.href = `/dashboard/messages?partner=${sender?.id || ''}`;
      } else {
        console.log('[NOTIFICATION-DEBUG] Already on messages page, dispatching event');
        // Dispatch an event to notify components about the notification click
        window.dispatchEvent(new CustomEvent('chat:notification:click', {
          detail: {
            conversationId: conversationId || '',
            senderId: sender?.id || ''
          }
        }));
      }

      // Close the notification
      this.close();
    };

    // Handle notification close
    notification.onclose = () => {
      if (notificationManager) {
        notificationManager.removeNotification(notificationTag);
      }
    };

    // Set up a listener to automatically close the notification when the message is read
    setupAutoCloseNotification(notification, conversationId);

    console.log('[NOTIFICATION-DEBUG] Notification created successfully');
    return true;
  } catch (error) {
    console.error('[NOTIFICATION-DEBUG] Error sending notification:', error);
    return false;
  }
};

// Function to set up auto-close for notifications when messages are read
const setupAutoCloseNotification = (notification, conversationId) => {
  try {
    if (!conversationId) return;

    // Set up a Pusher listener for read status updates
    if (typeof window !== 'undefined') {
      // Use dynamic import to avoid TypeScript errors with Pusher
      import('pusher-js').then(PusherModule => {
        const Pusher = PusherModule.default;

        // Create a temporary Pusher instance just for this notification
        const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY, {
          cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'eu',
          forceTLS: true
        });

        // Subscribe to the read status channel for this conversation
        const readChannel = pusher.subscribe(`conversation-${conversationId}-read`);

        // When messages are marked as read, close the notification
        readChannel.bind('messages-read', (data) => {
          console.log('[NOTIFICATION-DEBUG] Message read event received, closing notification');
          notification.close();

          // Clean up by unsubscribing and disconnecting
          pusher.unsubscribe(`conversation-${conversationId}-read`);
          pusher.disconnect();
        });

        // Also set up a cleanup function when the notification is closed
        notification.onclose = () => {
          console.log('[NOTIFICATION-DEBUG] Notification closed, cleaning up Pusher subscription');
          pusher.unsubscribe(`conversation-${conversationId}-read`);
          pusher.disconnect();
        };
      }).catch(err => {
        console.error('[NOTIFICATION-DEBUG] Error setting up Pusher for notification auto-close:', err);
      });
    }
  } catch (error) {
    console.error('[NOTIFICATION-DEBUG] Error setting up auto-close:', error);
  }
};

// Set up hourly email summaries for unread messages
export const setupHourlyEmailReminders = () => {
  // This function will be called to schedule hourly checks for unread messages
  const checkIntervalId = setInterval(() => {
    try {
      // Only send the request if the user is not actively looking at the chat
      if (document.hidden || !window.location.pathname.includes('/messages')) {
        // API call to trigger email reminders for unread messages
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/email-reminder`, {
          method: 'POST',
          credentials: 'include',
        }).catch(error => {
          console.error('Error triggering email reminders:', error);
        });
      }
    } catch (e) {
      console.error('Error in email reminder interval:', e);
    }
  }, 60 * 60 * 1000); // 1 hour in milliseconds

  return () => {
    // Cleanup function to clear the interval when component unmounts
    clearInterval(checkIntervalId);
  };
};

// Initialize notification services - call this at app startup
export const initNotificationServices = async () => {
  console.log('Initializing notification services');

  // Request permission for notifications immediately
  // without waiting for DOM ready - many browsers require user gesture
  const permissionGranted = await requestNotificationPermission();
  console.log(`Notification permission granted: ${permissionGranted}`);

  // Set up hourly email checks
  return setupHourlyEmailReminders();
};

// Add the test function to window for debugging
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.testNotification = testNotification;
  // @ts-ignore
  window.notificationManager = notificationManager;
}

const notificationService = {
  requestNotificationPermission,
  sendChatNotification,
  setupHourlyEmailReminders,
  initNotificationServices,
  testNotification,
  notificationManager
};

export default notificationService;