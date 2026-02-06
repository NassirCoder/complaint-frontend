import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComplaintService } from '../../../core/services/complaint.service';
import { TaskService } from '../../../core/services/task.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { Complaint } from '../../../core/models/complaint.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
    private complaintService = inject(ComplaintService);
    private taskService = inject(TaskService);

    isLoading = signal(true);

    complaintStats = signal({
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

    recentComplaints = signal<Complaint[]>([]);
    pendingAssignments = signal<Complaint[]>([]);

    ngOnInit(): void {
        this.loadDashboardData();
    }

    loadDashboardData(): void {
        this.isLoading.set(true);

        // Load complaint stats
        this.complaintService.getComplaintStats().subscribe({
            next: (stats) => this.complaintStats.set(stats)
        });

        // Load task stats
        this.taskService.getTaskStats().subscribe({
            next: (stats) => this.taskStats.set(stats)
        });

        // Load recent complaints
        this.complaintService.getComplaints(undefined, 0, 5).subscribe({
            next: (response) => {
                this.recentComplaints.set(response.content);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });

        // Load pending assignments
        this.complaintService.getComplaints({ status: 'PENDING' }, 0, 5).subscribe({
            next: (response) => this.pendingAssignments.set(response.content)
        });
    }

    getTimeAgo(date: Date): string {
        const now = new Date();
        const past = new Date(date);
        const diffMs = now.getTime() - past.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return 'Yesterday';
        return `${diffDays} days ago`;
    }
}
