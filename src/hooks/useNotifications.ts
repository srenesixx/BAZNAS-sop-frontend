"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import api from "@/lib/api";

export interface Notification {
    id: number;
    uuid: string;
    recipient_id: number;
    title: string;
    message: string;
    notification_type: 'info' | 'warning' | 'success' | 'error';
    is_read: '0' | '1';
    reference_type: string;
    reference_id: number;
    created_at: string;
}

export function useNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [latestNotification, setLatestNotification] = useState<Notification | null>(null);
    const prevNotifsRef = useRef<number[]>([]);

    const fetchNotifications = useCallback(async (isInitial = false) => {
        try {
            const response = await api.get('/notif');
            const list: Notification[] = response.data.data?.list || [];
            
            setNotifications(list);
            const unread = list.filter(n => n.is_read === '0');
            setUnreadCount(unread.length);

            // Check for brand new unread notifications to trigger pop-up
            if (unread.length > 0) {
                const newUnread = unread.filter(n => !prevNotifsRef.current.includes(n.id));
                if (newUnread.length > 0) {
                    // Only trigger popup if not initial load to avoid spamming existing unread
                    if (!isInitial) {
                        setLatestNotification(newUnread[0]);
                    }
                }
            }

            // Sync seen IDs
            prevNotifsRef.current = list.map(n => n.id);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    }, []);

    useEffect(() => {
        fetchNotifications(true);

        // Polling every 30 seconds
        const interval = setInterval(() => {
            fetchNotifications();
        }, 30000);

        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const markAsRead = async (id: number) => {
        try {
            await api.patch(`/notif/update/${id}`, { isRead: '1' });
            await fetchNotifications();
        } catch (error) {
            console.error("Failed to mark notification as read:", error);
        }
    };

    const clearLatest = () => setLatestNotification(null);

    return {
        notifications,
        unreadCount,
        latestNotification,
        markAsRead,
        clearLatest,
        refresh: fetchNotifications
    };
}
