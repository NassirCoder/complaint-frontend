import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComplaintService } from '../../../core/services/complaint.service';
import { Complaint, ComplaintStatus, STATUS_LABELS, CATEGORY_ICONS } from '../../../core/models/complaint.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusPipe } from '../../../shared/pipes/status.pipe';

@Component({
    selector: 'app-my-complaints',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent, StatusPipe],
    templateUrl: './my-complaints.component.html',
    styleUrl: './my-complaints.component.css'
})
export class MyComplaintsComponent implements OnInit {
    private complaintService = inject(ComplaintService);

    complaints = signal<Complaint[]>([]);
    isLoading = signal(true);
    activeFilter = signal<ComplaintStatus | 'ALL'>('ALL');
    stats = signal({ pending: 0, inProgress: 0, resolved: 0, total: 0 });

    filters: { value: ComplaintStatus | 'ALL'; label: string; icon: string }[] = [
        { value: 'ALL', label: 'All', icon: '📋' },
        { value: 'PENDING', label: 'Pending', icon: '⏳' },
        { value: 'IN_PROGRESS', label: 'In Progress', icon: '🔧' },
        { value: 'RESOLVED', label: 'Resolved', icon: '✅' }
    ];

    categoryIcons = CATEGORY_ICONS;
    statusLabels = STATUS_LABELS;

    ngOnInit(): void {
        this.loadComplaints();
        this.loadStats();
    }

    loadComplaints(): void {
        this.isLoading.set(true);
        this.complaintService.getMyComplaints().subscribe({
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
            next: (stats) => this.stats.set(stats),
            error: () => { }
        });
    }

    setFilter(filter: ComplaintStatus | 'ALL'): void {
        this.activeFilter.set(filter);
    }

    get filteredComplaints(): Complaint[] {
        const filter = this.activeFilter();
        if (filter === 'ALL') return this.complaints();
        return this.complaints().filter(c => c.status === filter);
    }

    getTimeAgo(date: Date): string {
        const now = new Date();
        const past = new Date(date);
        const diffMs = now.getTime() - past.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return `${Math.floor(diffDays / 30)} months ago`;
    }
}
