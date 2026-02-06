import { Injectable, signal, computed } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message?: string;
    duration?: number;
    dismissible?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private readonly DEFAULT_DURATION = 5000;
    private notificationsSignal = signal<Notification[]>([]);

    readonly notifications = this.notificationsSignal.asReadonly();
    readonly hasNotifications = computed(() => this.notificationsSignal().length > 0);

    private generateId(): string {
        return `notif_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }

    show(notification: Omit<Notification, 'id'>): string {
        const id = this.generateId();
        const newNotification: Notification = {
            ...notification,
            id,
            duration: notification.duration ?? this.DEFAULT_DURATION,
            dismissible: notification.dismissible ?? true
        };

        this.notificationsSignal.update(notifications => [...notifications, newNotification]);

        if (newNotification.duration && newNotification.duration > 0) {
            setTimeout(() => this.dismiss(id), newNotification.duration);
        }

        return id;
    }

    success(title: string, message?: string): string {
        return this.show({ type: 'success', title, message });
    }

    error(title: string, message?: string): string {
        return this.show({ type: 'error', title, message, duration: 8000 });
    }

    warning(title: string, message?: string): string {
        return this.show({ type: 'warning', title, message });
    }

    info(title: string, message?: string): string {
        return this.show({ type: 'info', title, message });
    }

    dismiss(id: string): void {
        this.notificationsSignal.update(notifications =>
            notifications.filter(n => n.id !== id)
        );
    }

    dismissAll(): void {
        this.notificationsSignal.set([]);
    }
}
