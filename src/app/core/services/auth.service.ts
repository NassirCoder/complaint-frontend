import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse, UserRole } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = 'http://localhost:8080/api/auth';
    private readonly TOKEN_KEY = 'auth_token';
    private readonly USER_KEY = 'auth_user';

    private currentUserSignal = signal<User | null>(this.getStoredUser());
    private isLoadingSignal = signal<boolean>(false);

    readonly currentUser = this.currentUserSignal.asReadonly();
    readonly isLoading = this.isLoadingSignal.asReadonly();

    readonly isAuthenticated = computed(() => !!this.currentUserSignal());
    readonly userRole = computed(() => this.currentUserSignal()?.role ?? null);
    readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'ADMIN');
    readonly isTechnician = computed(() => this.currentUserSignal()?.role === 'TECHNICIAN');
    readonly isCitizen = computed(() => this.currentUserSignal()?.role === 'CITIZEN');

    constructor(
        private http: HttpClient,
        private router: Router
    ) { }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        this.isLoadingSignal.set(true);

        return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
            tap(response => {
                this.storeAuthData(response);
                this.currentUserSignal.set(response.user);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    register(data: RegisterRequest): Observable<AuthResponse> {
        this.isLoadingSignal.set(true);

        return this.http.post<AuthResponse>(`${this.API_URL}/register`, data).pipe(
            tap(response => {
                this.storeAuthData(response);
                this.currentUserSignal.set(response.user);
                this.isLoadingSignal.set(false);
            }),
            catchError(error => {
                this.isLoadingSignal.set(false);
                return throwError(() => error);
            })
        );
    }

    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.currentUserSignal.set(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    hasRole(role: UserRole): boolean {
        return this.currentUserSignal()?.role === role;
    }

    hasAnyRole(roles: UserRole[]): boolean {
        const userRole = this.currentUserSignal()?.role;
        return userRole ? roles.includes(userRole) : false;
    }

    getDefaultRoute(): string {
        const role = this.currentUserSignal()?.role;
        switch (role) {
            case 'ADMIN':
                return '/admin/dashboard';
            case 'TECHNICIAN':
                return '/technician/tasks';
            case 'CITIZEN':
                return '/citizen/complaints';
            default:
                return '/login';
        }
    }

    private storeAuthData(response: AuthResponse): void {
        localStorage.setItem(this.TOKEN_KEY, response.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    }

    private getStoredUser(): User | null {
        const userJson = localStorage.getItem(this.USER_KEY);
        if (userJson) {
            try {
                return JSON.parse(userJson);
            } catch {
                return null;
            }
        }
        return null;
    }
}
