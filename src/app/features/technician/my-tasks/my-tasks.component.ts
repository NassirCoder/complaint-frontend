import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { Task, TaskStatus, TASK_STATUS_LABELS } from '../../../core/models/task.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusPipe } from '../../../shared/pipes/status.pipe';

@Component({
    selector: 'app-my-tasks',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent, StatusPipe],
    templateUrl: './my-tasks.component.html',
    styleUrl: './my-tasks.component.css'
})
export class MyTasksComponent implements OnInit {
    private taskService = inject(TaskService);

    tasks = signal<Task[]>([]);
    isLoading = signal(true);
    activeFilter = signal<string>('ALL');

    stats = signal({
        pending: 0,
        inProgress: 0,
        completed: 0,
        total: 0
    });

    filters = [
        { value: 'ALL', label: 'All Tasks', icon: '📋' },
        { value: 'PENDING', label: 'Pending', icon: '📌' },
        { value: 'IN_PROGRESS', label: 'In Progress', icon: '🔧' },
        { value: 'COMPLETED', label: 'Completed', icon: '✅' }
    ];

    statusLabels = TASK_STATUS_LABELS;

    ngOnInit(): void {
        this.loadTasks();
        this.loadStats();
    }

    loadTasks(): void {
        this.isLoading.set(true);
        this.taskService.getMyTasks().subscribe({
            next: (response) => {
                this.tasks.set(response.content);
                this.isLoading.set(false);
            },
            error: () => {
                this.isLoading.set(false);
            }
        });
    }

    loadStats(): void {
        this.taskService.getTaskStats().subscribe({
            next: (stats) => this.stats.set(stats)
        });
    }

    setFilter(filter: string): void {
        this.activeFilter.set(filter);
    }

    get filteredTasks(): Task[] {
        const filter = this.activeFilter();
        if (filter === 'ALL') return this.tasks();
        return this.tasks().filter(t => t.status === filter);
    }

    startTask(taskId: number): void {
        this.taskService.startTask(taskId).subscribe({
            next: () => {
                this.loadTasks();
                this.loadStats();
            }
        });
    }

    completeTask(taskId: number): void {
        this.taskService.completeTask(taskId).subscribe({
            next: () => {
                this.loadTasks();
                this.loadStats();
            }
        });
    }

    getPriorityClass(priority: string): string {
        switch (priority) {
            case 'URGENT': return 'priority-urgent';
            case 'HIGH': return 'priority-high';
            case 'MEDIUM': return 'priority-medium';
            default: return 'priority-low';
        }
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
