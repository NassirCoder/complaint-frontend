import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import {
    Complaint,
    ComplaintCreateRequest,
    ComplaintUpdateRequest,
    ComplaintFilter
} from '../models/complaint.model';

export interface PaginatedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
}

@Injectable({
    providedIn: 'root'
})
export class ComplaintService {
    private readonly API_URL = 'http://localhost:8080/api/complaints';

    private complaintsSignal = signal<Complaint[]>([]);
    private isLoadingSignal = signal<boolean>(false);
    private selectedComplaintSignal = signal<Complaint | null>(null);

    readonly complaints = this.complaintsSignal.asReadonly();
    readonly isLoading = this.isLoadingSignal.asReadonly();
    readonly selectedComplaint = this.selectedComplaintSignal.asReadonly();

    constructor(private http: HttpClient) { }

    getComplaints(filter?: ComplaintFilter, page = 0, size = 10): Observable<PaginatedResponse<Complaint>> {
        this.isLoadingSignal.set(true);

        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (filter) {
            if (filter.status) params = params.set('status', filter.status);
            if (filter.category) params = params.set('category', filter.category);
            if (filter.priority) params = params.set('priority', filter.priority);
            if (filter.searchTerm) params = params.set('search', filter.searchTerm);
            if (filter.fromDate) params = params.set('fromDate', filter.fromDate.toISOString());
            if (filter.toDate) params = params.set('toDate', filter.toDate.toISOString());
        }

        return this.http.get<PaginatedResponse<Complaint>>(this.API_URL, { params }).pipe(
            tap(response => {
                this.complaintsSignal.set(response.content);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getMyComplaints(page = 0, size = 10): Observable<PaginatedResponse<Complaint>> {
        this.isLoadingSignal.set(true);

        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        return this.http.get<PaginatedResponse<Complaint>>(`${this.API_URL}/my`, { params }).pipe(
            tap(response => {
                this.complaintsSignal.set(response.content);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getComplaintById(id: number): Observable<Complaint> {
        this.isLoadingSignal.set(true);

        return this.http.get<Complaint>(`${this.API_URL}/${id}`).pipe(
            tap(complaint => {
                this.selectedComplaintSignal.set(complaint);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getComplaintByTrackingNumber(trackingNumber: string): Observable<Complaint> {
        this.isLoadingSignal.set(true);

        return this.http.get<Complaint>(`${this.API_URL}/track/${trackingNumber}`).pipe(
            tap(complaint => {
                this.selectedComplaintSignal.set(complaint);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    createComplaint(data: ComplaintCreateRequest): Observable<Complaint> {
        this.isLoadingSignal.set(true);

        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('category', data.category);
        formData.append('location', data.location);

        if (data.latitude) formData.append('latitude', data.latitude.toString());
        if (data.longitude) formData.append('longitude', data.longitude.toString());

        if (data.images) {
            data.images.forEach((image, index) => {
                formData.append(`images`, image);
            });
        }

        return this.http.post<Complaint>(this.API_URL, formData).pipe(
            tap(complaint => {
                this.complaintsSignal.update(complaints => [complaint, ...complaints]);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    updateComplaint(id: number, data: ComplaintUpdateRequest): Observable<Complaint> {
        this.isLoadingSignal.set(true);

        return this.http.patch<Complaint>(`${this.API_URL}/${id}`, data).pipe(
            tap(updatedComplaint => {
                this.complaintsSignal.update(complaints =>
                    complaints.map(c => c.id === id ? updatedComplaint : c)
                );
                if (this.selectedComplaintSignal()?.id === id) {
                    this.selectedComplaintSignal.set(updatedComplaint);
                }
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getComplaintStats(): Observable<{ pending: number; inProgress: number; resolved: number; total: number }> {
        return this.http.get<{ pending: number; inProgress: number; resolved: number; total: number }>(
            `${this.API_URL}/stats`
        );
    }

    clearSelection(): void {
        this.selectedComplaintSignal.set(null);
    }
}
