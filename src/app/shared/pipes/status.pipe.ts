import { Pipe, PipeTransform } from '@angular/core';
import { ComplaintStatus, STATUS_LABELS } from '../../core/models/complaint.model';
import { TaskStatus, TASK_STATUS_LABELS } from '../../core/models/task.model';

@Pipe({
    name: 'status',
    standalone: true
})
export class StatusPipe implements PipeTransform {
    transform(value: ComplaintStatus | TaskStatus | string, type: 'label' | 'class' = 'label'): string {
        if (type === 'label') {
            return this.getLabel(value);
        }
        return this.getClass(value);
    }

    private getLabel(status: string): string {
        // Check complaint status labels first
        if (status in STATUS_LABELS) {
            return STATUS_LABELS[status as ComplaintStatus];
        }
        // Check task status labels
        if (status in TASK_STATUS_LABELS) {
            return TASK_STATUS_LABELS[status as TaskStatus];
        }
        // Fallback: format the string
        return status
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/\b\w/g, c => c.toUpperCase());
    }

    private getClass(status: string): string {
        switch (status) {
            case 'PENDING':
                return 'badge-pending';
            case 'ASSIGNED':
            case 'ACCEPTED':
                return 'badge-warning';
            case 'IN_PROGRESS':
                return 'badge-progress';
            case 'RESOLVED':
            case 'COMPLETED':
                return 'badge-resolved';
            case 'CLOSED':
                return 'badge-resolved';
            case 'REJECTED':
            case 'CANCELLED':
                return 'badge-urgent';
            default:
                return 'badge-pending';
        }
    }
}
