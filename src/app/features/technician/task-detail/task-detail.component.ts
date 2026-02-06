import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusPipe } from '../../../shared/pipes/status.pipe';
import { NotificationService } from '../../../core/services/notification.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
    selector: 'app-task-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent, StatusPipe, ReactiveFormsModule],
    templateUrl: './task-detail.component.html',
    styleUrl: './task-detail.component.css'
})
export class TaskDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private taskService = inject(TaskService);
    private notificationService = inject(NotificationService);
    private fb = inject(FormBuilder);

    task = signal<Task | null>(null);
    isLoading = signal(true);
    isUpdating = signal(false);

    remarksForm: FormGroup;

    constructor() {
        this.remarksForm = this.fb.group({
            remarks: ['']
        });
    }

    ngOnInit(): void {
        const taskId = this.route.snapshot.paramMap.get('id');
        if (taskId) {
            this.loadTask(+taskId);
        }
    }

    loadTask(id: number): void {
        this.isLoading.set(true);
        this.taskService.getTaskById(id).subscribe({
            next: (task: Task) => {
                this.task.set(task);
                this.remarksForm.patchValue({ remarks: task.notes || '' });
                this.isLoading.set(false);
            },
            error: () => {
                this.isLoading.set(false);
                this.notificationService.error('Error', 'Task not found');
                this.router.navigate(['/technician/tasks']);
            }
        });
    }

    startTask(): void {
        const task = this.task();
        if (!task) return;

        this.isUpdating.set(true);
        this.taskService.startTask(task.id).subscribe({
            next: (updated: Task) => {
                this.task.set(updated);
                this.isUpdating.set(false);
                this.notificationService.success('Started!', 'Task is now in progress');
            },
            error: () => {
                this.isUpdating.set(false);
                this.notificationService.error('Error', 'Failed to start task');
            }
        });
    }

    completeTask(): void {
        const task = this.task();
        if (!task) return;

        this.isUpdating.set(true);
        const remarks = this.remarksForm.get('remarks')?.value;

        this.taskService.completeTask(task.id, remarks).subscribe({
            next: (updated: Task) => {
                this.task.set(updated);
                this.isUpdating.set(false);
                this.notificationService.success('Completed!', 'Great work! Task has been marked as completed');
                this.router.navigate(['/technician/tasks']);
            },
            error: () => {
                this.isUpdating.set(false);
                this.notificationService.error('Error', 'Failed to complete task');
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

    formatDate(date: Date | undefined): string {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('sw-TZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
