import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { UserRole } from '../../../core/models/user.model';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, LoadingSpinnerComponent],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css'
})
export class RegisterComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    registerForm: FormGroup;
    isLoading = signal(false);
    showPassword = signal(false);
    showConfirmPassword = signal(false);
    currentStep = signal(1);
    selectedRole = signal<UserRole | null>(null);

    roles: { value: UserRole; label: string; icon: string; description: string }[] = [
        {
            value: 'CITIZEN',
            label: 'Citizen',
            icon: '👤',
            description: 'Report electricity issues and track your complaints'
        },
        {
            value: 'TECHNICIAN',
            label: 'Technician',
            icon: '👷',
            description: 'Receive and resolve assigned electricity tasks'
        }
    ];

    constructor() {
        this.registerForm = this.fb.group({
            firstName: ['', [Validators.required, Validators.minLength(2)]],
            lastName: ['', [Validators.required, Validators.minLength(2)]],
            email: ['', [Validators.required, Validators.email]],
            phone: ['', [Validators.pattern(/^\+?[0-9]{10,15}$/)]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            confirmPassword: ['', [Validators.required]],
            role: ['', [Validators.required]],
            agreeTerms: [false, [Validators.requiredTrue]]
        }, {
            validators: this.passwordMatchValidator
        });
    }

    passwordMatchValidator(g: FormGroup) {
        const password = g.get('password')?.value;
        const confirmPassword = g.get('confirmPassword')?.value;
        return password === confirmPassword ? null : { passwordMismatch: true };
    }

    selectRole(role: UserRole): void {
        this.selectedRole.set(role);
        this.registerForm.patchValue({ role });
        this.goToStep(2);
    }

    goToStep(step: number): void {
        this.currentStep.set(step);
    }

    togglePasswordVisibility(field: 'password' | 'confirm'): void {
        if (field === 'password') {
            this.showPassword.update(v => !v);
        } else {
            this.showConfirmPassword.update(v => !v);
        }
    }

    getPasswordStrength(): { strength: number; label: string; class: string } {
        const password = this.registerForm.get('password')?.value || '';
        let strength = 0;

        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 2) return { strength, label: 'Weak', class: 'weak' };
        if (strength <= 3) return { strength, label: 'Fair', class: 'fair' };
        if (strength <= 4) return { strength, label: 'Good', class: 'good' };
        return { strength, label: 'Strong', class: 'strong' };
    }

    onSubmit(): void {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        const { firstName, lastName, email, phone, password, role } = this.registerForm.value;

        this.authService.register({ firstName, lastName, email, phone, password, role }).subscribe({
            next: () => {
                this.isLoading.set(false);
                this.notificationService.success('Account Created!', 'Welcome to PowerTrack. You are now logged in.');
                this.router.navigate([this.authService.getDefaultRoute()]);
            },
            error: (error) => {
                this.isLoading.set(false);
                const message = error?.error?.message || 'Registration failed. Please try again.';
                this.notificationService.error('Registration Failed', message);
            }
        });
    }

    get firstNameControl() { return this.registerForm.get('firstName'); }
    get lastNameControl() { return this.registerForm.get('lastName'); }
    get emailControl() { return this.registerForm.get('email'); }
    get phoneControl() { return this.registerForm.get('phone'); }
    get passwordControl() { return this.registerForm.get('password'); }
    get confirmPasswordControl() { return this.registerForm.get('confirmPassword'); }
}
