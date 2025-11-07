"use client";

import { useEffect, useState } from "react";
import Pusher from "pusher-js";

// Create a singleton Pusher instance
let pusher: Pusher;

export function usePusher(channelName: string) {
  const [channel, setChannel] = useState<any>(null);

  useEffect(() => {
    // Initialize Pusher if not already initialized
    if (!pusher) {
      pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY || '', {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'eu',
        forceTLS: true,
      });
    }

    // Only subscribe to valid non-empty channel names
    if (channelName && channelName.trim() !== '') {
      try {
        // Subscribe to the channel
        const newChannel = pusher.subscribe(channelName);
        setChannel(newChannel);

        // Return cleanup function
        return () => {
          // Unsubscribe and clean up on unmount or when channelName changes
          pusher.unsubscribe(channelName);
          setChannel(null);
        };
      } catch (error) {
        console.error(`[Pusher] Error subscribing to channel ${channelName}:`, error);
        setChannel(null);
      }
    } else {
      // Reset channel to null for empty channelNames
      setChannel(null);
    }
  }, [channelName]);

  return channel;
} 