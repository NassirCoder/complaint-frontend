import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Task, TaskCreateRequest, TaskUpdateRequest, TaskFilter } from '../models/task.model';
import { PaginatedResponse } from './complaint.service';

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    private readonly API_URL = 'http://localhost:8080/api/tasks';

    private tasksSignal = signal<Task[]>([]);
    private isLoadingSignal = signal<boolean>(false);
    private selectedTaskSignal = signal<Task | null>(null);

    readonly tasks = this.tasksSignal.asReadonly();
    readonly isLoading = this.isLoadingSignal.asReadonly();
    readonly selectedTask = this.selectedTaskSignal.asReadonly();

    constructor(private http: HttpClient) { }

    getTasks(filter?: TaskFilter, page = 0, size = 10): Observable<PaginatedResponse<Task>> {
        this.isLoadingSignal.set(true);

        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (filter) {
            if (filter.status) params = params.set('status', filter.status);
            if (filter.priority) params = params.set('priority', filter.priority);
            if (filter.technicianId) params = params.set('technicianId', filter.technicianId.toString());
            if (filter.fromDate) params = params.set('fromDate', filter.fromDate.toISOString());
            if (filter.toDate) params = params.set('toDate', filter.toDate.toISOString());
        }

        return this.http.get<PaginatedResponse<Task>>(this.API_URL, { params }).pipe(
            tap(response => {
                this.tasksSignal.set(response.content);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getMyTasks(page = 0, size = 10): Observable<PaginatedResponse<Task>> {
        this.isLoadingSignal.set(true);

        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        return this.http.get<PaginatedResponse<Task>>(`${this.API_URL}/my`, { params }).pipe(
            tap(response => {
                this.tasksSignal.set(response.content);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getTaskById(id: number): Observable<Task> {
        this.isLoadingSignal.set(true);

        return this.http.get<Task>(`${this.API_URL}/${id}`).pipe(
            tap(task => {
                this.selectedTaskSignal.set(task);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    createTask(data: TaskCreateRequest): Observable<Task> {
        this.isLoadingSignal.set(true);

        return this.http.post<Task>(this.API_URL, data).pipe(
            tap(task => {
                this.tasksSignal.update(tasks => [task, ...tasks]);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    updateTask(id: number, data: TaskUpdateRequest): Observable<Task> {
        this.isLoadingSignal.set(true);

        const formData = new FormData();
        if (data.status) formData.append('status', data.status);
        if (data.notes) formData.append('notes', data.notes);
        if (data.actualDuration) formData.append('actualDuration', data.actualDuration.toString());
        if (data.images) {
            data.images.forEach(image => {
                formData.append('images', image);
            });
        }

        return this.http.patch<Task>(`${this.API_URL}/${id}`, formData).pipe(
            tap(updatedTask => {
                this.tasksSignal.update(tasks =>
                    tasks.map(t => t.id === id ? updatedTask : t)
                );
                if (this.selectedTaskSignal()?.id === id) {
                    this.selectedTaskSignal.set(updatedTask);
                }
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    acceptTask(id: number): Observable<Task> {
        return this.updateTask(id, { status: 'ACCEPTED' });
    }

    startTask(id: number): Observable<Task> {
        return this.updateTask(id, { status: 'IN_PROGRESS' });
    }

    completeTask(id: number, notes?: string, images?: File[]): Observable<Task> {
        return this.updateTask(id, { status: 'COMPLETED', notes, images });
    }

    getTaskStats(): Observable<{ pending: number; inProgress: number; completed: number; total: number }> {
        return this.http.get<{ pending: number; inProgress: number; completed: number; total: number }>(
            `${this.API_URL}/stats`
        );
    }

    clearSelection(): void {
        this.selectedTaskSignal.set(null);
    }
}
