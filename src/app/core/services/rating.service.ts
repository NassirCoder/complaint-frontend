import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Rating, RatingCreateRequest, TechnicianStats } from '../models/rating.model';

@Injectable({
    providedIn: 'root'
})
export class RatingService {
    private readonly API_URL = 'http://localhost:8080/api/ratings';

    private isLoadingSignal = signal<boolean>(false);
    readonly isLoading = this.isLoadingSignal.asReadonly();

    constructor(private http: HttpClient) { }

    createRating(data: RatingCreateRequest): Observable<Rating> {
        this.isLoadingSignal.set(true);

        return this.http.post<Rating>(this.API_URL, data).pipe(
            tap(() => {
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getRatingsForTechnician(technicianId: number): Observable<Rating[]> {
        this.isLoadingSignal.set(true);

        return this.http.get<Rating[]>(`${this.API_URL}/technician/${technicianId}`).pipe(
            tap(() => {
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    getTechnicianStats(technicianId: number): Observable<TechnicianStats> {
        return this.http.get<TechnicianStats>(`${this.API_URL}/technician/${technicianId}/stats`);
    }

    getRatingForComplaint(complaintId: number): Observable<Rating | null> {
        return this.http.get<Rating | null>(`${this.API_URL}/complaint/${complaintId}`);
    }

    canRateComplaint(complaintId: number): Observable<boolean> {
        return this.http.get<boolean>(`${this.API_URL}/can-rate/${complaintId}`);
    }
}
