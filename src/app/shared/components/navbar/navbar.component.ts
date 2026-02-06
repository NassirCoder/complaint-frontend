import { Component, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.css'
})
export class NavbarComponent {
    private authService = inject(AuthService);

    isMenuOpen = signal(false);
    isProfileOpen = signal(false);
    isDarkMode = signal(true);

    currentUser = this.authService.currentUser;
    isAuthenticated = this.authService.isAuthenticated;

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (!target.closest('.profile-dropdown') && !target.closest('.profile-trigger')) {
            this.isProfileOpen.set(false);
        }
    }

    toggleMenu(): void {
        this.isMenuOpen.update(v => !v);
    }

    toggleProfile(): void {
        this.isProfileOpen.update(v => !v);
    }

    toggleTheme(): void {
        this.isDarkMode.update(v => !v);
        document.documentElement.setAttribute('data-theme', this.isDarkMode() ? 'dark' : 'light');
    }

    logout(): void {
        this.authService.logout();
        this.isProfileOpen.set(false);
    }

    isAdmin(): boolean {
        return this.currentUser()?.role === 'ADMIN';
    }

    isTechnician(): boolean {
        return this.currentUser()?.role === 'TECHNICIAN';
    }
}
