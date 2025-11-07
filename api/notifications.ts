import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/utils/api';
import { Notification } from '@/types/notification';

export type { Notification };

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    pages: number;
    page: number;
    limit: number;
  };
}

// Query key for notifications
export const NOTIFICATIONS_QUERY_KEY = 'notifications';

// Fetch user notifications
export const fetchNotifications = async (): Promise<Notification[]> => {
  try {
    const response = await api.notifications.getAll();
    return response.data.notifications || [];
  } catch (error) {
    throw new Error((error as ApiError).message || 'Failed to fetch notifications');
  }
};

// Fetch paginated notifications
export const fetchPaginatedNotifications = async (
  page = 1,
  limit = 20
): Promise<PaginatedResponse<Notification>> => {
  try {
    const response = await api.notifications.getPaginated(page, limit);
    const data = response.data;

    return {
      data: data.notifications || [],
      pagination: data.pagination || {
        total: 0,
        pages: 0,
        page: page,
        limit: limit
      }
    };
  } catch (error) {
    throw new Error((error as ApiError).message || 'Failed to fetch notifications');
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId: number): Promise<{ success: boolean }> => {
  try {
    const response = await api.notifications.markAsRead(notificationId);
    return response.data;
  } catch (error) {
    throw new Error((error as ApiError).message || 'Failed to mark notification as read');
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (): Promise<{ success: boolean }> => {
  try {
    const response = await api.notifications.markAllAsRead();
    return response.data;
  } catch (error) {
    throw new Error((error as ApiError).message || 'Failed to mark all notifications as read');
  }
};

// React Query hook for notifications
export const useNotifications = (options = {}) => {
  return useQuery<Notification[]>({
    queryKey: [NOTIFICATIONS_QUERY_KEY],
    queryFn: fetchNotifications,
    refetchInterval: 60000, // Refetch every minute
    ...options,
  });
};

// React Query hook for paginated notifications
export const usePaginatedNotifications = (page = 1, limit = 20, options = {}) => {
  return useQuery<PaginatedResponse<Notification>>({
    queryKey: [NOTIFICATIONS_QUERY_KEY, 'paginated', page, limit],
    queryFn: () => fetchPaginatedNotifications(page, limit),
    placeholderData: (previousData) => previousData, // Use placeholder data instead of keepPreviousData
    refetchInterval: 60000, // Refetch every minute
    ...options,
  });
};

// React Query hook for marking notification as read
export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) => markNotificationAsRead(notificationId),
    onMutate: async (notificationId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });

      // Snapshot the previous value
      const previousNotifications = queryClient.getQueryData<Notification[]>([NOTIFICATIONS_QUERY_KEY]);

      // Optimistically update to the new value
      queryClient.setQueryData<Notification[]>([NOTIFICATIONS_QUERY_KEY], (old) => {
        if (!old) return old;

        return old.map(notification =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        );
      });

      // Also update any paginated data
      const paginatedKeys = queryClient.getQueryCache().findAll({
        predicate: query => query.queryKey[0] === NOTIFICATIONS_QUERY_KEY && query.queryKey[1] === 'paginated'
      });

      for (const queryKey of paginatedKeys) {
        const data = queryClient.getQueryData<PaginatedResponse<Notification>>(queryKey.queryKey);
        if (data) {
          queryClient.setQueryData(queryKey.queryKey, {
            ...data,
            data: data.data.map(notification =>
              notification.id === notificationId
                ? { ...notification, isRead: true }
                : notification
            )
          });
        }
      }

      return { previousNotifications };
    },
    onError: (err, _variables, context) => {
      // If the mutation fails, use the context to roll back
      if (context?.previousNotifications) {
        queryClient.setQueryData([NOTIFICATIONS_QUERY_KEY], context.previousNotifications);
      }
      toast.error('Failed to mark notification as read');
    },
    onSettled: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });
    },
  });
};

// React Query hook for marking all notifications as read
export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onMutate: async () => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });

      // Snapshot the previous value
      const previousNotifications = queryClient.getQueryData<Notification[]>([NOTIFICATIONS_QUERY_KEY]);

      // Optimistically update to the new value
      queryClient.setQueryData<Notification[]>([NOTIFICATIONS_QUERY_KEY], (old) => {
        if (!old) return old;

        return old.map(notification => ({ ...notification, isRead: true }));
      });

      // Also update any paginated data
      const paginatedKeys = queryClient.getQueryCache().findAll({
        predicate: query => query.queryKey[0] === NOTIFICATIONS_QUERY_KEY && query.queryKey[1] === 'paginated'
      });

      for (const queryKey of paginatedKeys) {
        const data = queryClient.getQueryData<PaginatedResponse<Notification>>(queryKey.queryKey);
        if (data) {
          queryClient.setQueryData(queryKey.queryKey, {
            ...data,
            data: data.data.map(notification => ({ ...notification, isRead: true }))
          });
        }
      }

      return { previousNotifications };
    },
    onError: (err, _variables, context) => {
      // If the mutation fails, use the context to roll back
      if (context?.previousNotifications) {
        queryClient.setQueryData([NOTIFICATIONS_QUERY_KEY], context.previousNotifications);
      }
      toast.error('Failed to mark all notifications as read');
    },
    onSuccess: () => {
      toast.success('All notifications marked as read');
    },
    onSettled: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });
    },
  });
};