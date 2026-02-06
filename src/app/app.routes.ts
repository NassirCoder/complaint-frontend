import { Routes } from '@angular/router';
import { authGuard, guestGuard, adminGuard, technicianGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    // Public Routes
    {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
    },
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },

    // Admin Routes
    {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'complaints',
                loadComponent: () => import('./features/admin/complaints-list/complaints-list.component').then(m => m.ComplaintsListComponent)
            },
            {
                path: 'complaint/:id',
                loadComponent: () => import('./features/admin/complaint-detail/complaint-detail.component').then(m => m.ComplaintDetailComponent)
            },
            {
                path: 'assign/:id',
                loadComponent: () => import('./features/admin/assign-technician/assign-technician.component').then(m => m.AssignTechnicianComponent)
            },
            {
                path: 'technicians',
                loadComponent: () => import('./features/admin/technicians/technicians.component').then(m => m.TechniciansComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./features/admin/reports/reports.component').then(m => m.ReportsComponent)
            }
        ]
    },

    // Technician Routes
    {
        path: 'technician',
        canActivate: [technicianGuard],
        children: [
            {
                path: '',
                redirectTo: 'tasks',
                pathMatch: 'full'
            },
            {
                path: 'tasks',
                loadComponent: () => import('./features/technician/my-tasks/my-tasks.component').then(m => m.MyTasksComponent)
            },
            {
                path: 'task/:id',
                loadComponent: () => import('./features/technician/task-detail/task-detail.component').then(m => m.TaskDetailComponent)
            }
        ]
    },

    // Fallback
    {
        path: '**',
        redirectTo: ''
    }
];
