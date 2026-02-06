import { User } from './user.model';

export type ComplaintStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED';

export type ComplaintCategory =
    | 'POWER_OUTAGE'
    | 'FAULTY_METER'
    | 'VOLTAGE_FLUCTUATION'
    | 'BILLING_ISSUE'
    | 'STREET_LIGHT'
    | 'TRANSFORMER_ISSUE'
    | 'WIRE_DAMAGE'
    | 'OTHER';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Complaint {
    id: number;
    trackingNumber: string;
    title: string;
    description: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    status: ComplaintStatus;
    location: string;
    latitude?: number;
    longitude?: number;
    images?: string[];
    citizen: User;
    assignedTechnician?: User;
    createdAt: Date;
    updatedAt?: Date;
    resolvedAt?: Date;
    estimatedResolutionTime?: Date;
}

export interface ComplaintCreateRequest {
    title: string;
    description: string;
    category: ComplaintCategory;
    location: string;
    latitude?: number;
    longitude?: number;
    images?: File[];
}

export interface ComplaintUpdateRequest {
    status?: ComplaintStatus;
    priority?: ComplaintPriority;
    assignedTechnicianId?: number;
    estimatedResolutionTime?: Date;
}

export interface ComplaintFilter {
    status?: ComplaintStatus;
    category?: ComplaintCategory;
    priority?: ComplaintPriority;
    fromDate?: Date;
    toDate?: Date;
    searchTerm?: string;
}

export const CATEGORY_ICONS: Record<ComplaintCategory, string> = {
    POWER_OUTAGE: '⚡',
    FAULTY_METER: '📊',
    VOLTAGE_FLUCTUATION: '📈',
    BILLING_ISSUE: '💰',
    STREET_LIGHT: '💡',
    TRANSFORMER_ISSUE: '🔌',
    WIRE_DAMAGE: '🔧',
    OTHER: '📝'
};

export const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
    POWER_OUTAGE: 'Power Outage',
    FAULTY_METER: 'Faulty Meter',
    VOLTAGE_FLUCTUATION: 'Voltage Fluctuation',
    BILLING_ISSUE: 'Billing Issue',
    STREET_LIGHT: 'Street Light Problem',
    TRANSFORMER_ISSUE: 'Transformer Issue',
    WIRE_DAMAGE: 'Wire Damage',
    OTHER: 'Other'
};

export const STATUS_LABELS: Record<ComplaintStatus, string> = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    RESOLVED: 'Resolved',
    CLOSED: 'Closed',
    REJECTED: 'Rejected'
};
