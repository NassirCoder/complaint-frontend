import { User } from './user.model';
import { Complaint } from './complaint.model';

export interface Rating {
    id: number;
    complaint: Complaint;
    technician: User;
    citizen: User;
    score: number; // 1-5 stars
    comment?: string;
    tags?: RatingTag[];
    createdAt: Date;
}

export type RatingTag =
    | 'PROFESSIONAL'
    | 'PUNCTUAL'
    | 'FRIENDLY'
    | 'KNOWLEDGEABLE'
    | 'EFFICIENT'
    | 'CLEAN_WORK';

export interface RatingCreateRequest {
    complaintId: number;
    technicianId: number;
    score: number;
    comment?: string;
    tags?: RatingTag[];
}

export interface TechnicianStats {
    technicianId: number;
    averageRating: number;
    totalRatings: number;
    completedTasks: number;
    tagCounts: Record<RatingTag, number>;
}

export const RATING_TAG_LABELS: Record<RatingTag, string> = {
    PROFESSIONAL: 'Professional',
    PUNCTUAL: 'On Time',
    FRIENDLY: 'Friendly',
    KNOWLEDGEABLE: 'Knowledgeable',
    EFFICIENT: 'Efficient',
    CLEAN_WORK: 'Clean Work'
};
