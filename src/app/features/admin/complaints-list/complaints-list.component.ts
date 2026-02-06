import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComplaintService } from '../../../core/services/complaint.service';
import { TaskService } from '../../../core/services/task.service';
import { Complaint, ComplaintStatus, CATEGORY_ICONS, CATEGORY_LABELS } from '../../../core/models/complaint.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusPipe } from '../../../shared/pipes/status.pipe';

@Component({
    selector: 'app-complaints-list',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent, StatusPipe],
    templateUrl: './complaints-list.component.html',
    styleUrl: './complaints-list.component.css'
})
export class ComplaintsListComponent implements OnInit {
    private complaintService = inject(ComplaintService);
    private taskService = inject(TaskService);

    complaints = signal<Complaint[]>([]);
    isLoading = signal(true);
    activeFilter = signal<ComplaintStatus | 'ALL'>('ALL');
    searchTerm = signal('');

    stats = signal({
        pending: 0,
        inProgress: 0,
        resolved: 0,
        total: 0
    });

    taskStats = signal({
        pending: 0,
        inProgress: 0,
        completed: 0,
        total: 0
    });

    categoryIcons = CATEGORY_ICONS;
    categoryLabels = CATEGORY_LABELS;

    statusFilters: { value: ComplaintStatus | 'ALL'; label: string; color: string }[] = [
        { value: 'ALL', label: 'All Complaints', color: 'all' },
        { value: 'PENDING', label: 'Pending', color: 'pending' },
        { value: 'ASSIGNED', label: 'Assigned', color: 'warning' },
        { value: 'IN_PROGRESS', label: 'In Progress', color: 'progress' },
        { value: 'RESOLVED', label: 'Resolved', color: 'resolved' }
    ];

    ngOnInit(): void {
        this.loadComplaints();
        this.loadStats();
    }

    loadComplaints(): void {
        this.isLoading.set(true);
        this.complaintService.getComplaints().subscribe({
            next: (response) => {
                this.complaints.set(response.content);
                this.isLoading.set(false);
            },
            error: () => {
                this.isLoading.set(false);
            }
        });
    }

    loadStats(): void {
        this.complaintService.getComplaintStats().subscribe({
            next: (stats) => this.stats.set(stats)
        });
        this.taskService.getTaskStats().subscribe({
            next: (stats) => this.taskStats.set(stats)
        });
    }

    setFilter(filter: ComplaintStatus | 'ALL'): void {
        this.activeFilter.set(filter);
    }

    onSearch(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.searchTerm.set(input.value.toLowerCase());
    }

    get filteredComplaints(): Complaint[] {
        let result = this.complaints();

        const filter = this.activeFilter();
        if (filter !== 'ALL') {
            result = result.filter(c => c.status === filter);
        }

        const search = this.searchTerm();
        if (search) {
            result = result.filter(c =>
                c.title.toLowerCase().includes(search) ||
                c.trackingNumber.toLowerCase().includes(search) ||
                c.location.toLowerCase().includes(search)
            );
        }

        return result;
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
