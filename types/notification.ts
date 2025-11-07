export interface NotificationMetadata {
  fromUserId?: number;
  actionLink?: string;
  relatedEntityId?: number;
  relatedEntityType?: string;
}

export interface Notification {
  id: number;
  type: 'NEW_MESSAGE' | 'NEW_FAVORITE' | string;
  title?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  metadata?: NotificationMetadata;
}