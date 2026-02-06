import { User } from './user.model';
import { Complaint } from './complaint.model';

export type TaskStatus = 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Task {
    id: number;
    complaint: Complaint;
    technician: User;
    assignedBy: User;
    status: TaskStatus;
    priority: TaskPriority;
    instructions?: string;
    notes?: string;
    progressNotes?: TaskProgressNote[];
    images?: string[];
    estimatedDuration?: number; // in minutes
    actualDuration?: number; // in minutes
    startedAt?: Date;
    completedAt?: Date;
    createdAt: Date;
    updatedAt?: Date;
}

export interface TaskProgressNote {
    id: number;
    note: string;
    images?: string[];
    createdAt: Date;
}

export interface TaskCreateRequest {
    complaintId: number;
    technicianId: number;
    priority: TaskPriority;
    instructions?: string;
    estimatedDuration?: number;
}

export interface TaskUpdateRequest {
    status?: TaskStatus;
    notes?: string;
    images?: File[];
    actualDuration?: number;
}

export interface TaskFilter {
    status?: TaskStatus;
    priority?: TaskPriority;
    technicianId?: number;
    fromDate?: Date;
    toDate?: Date;
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
    PENDING: 'Pending',
    ACCEPTED: 'Accepted',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled'
};
