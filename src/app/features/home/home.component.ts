import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent {
    features = [
        {
            icon: '📊',
            title: 'Admin Dashboard',
            description: 'Monitor all complaints, assign technicians, and generate reports'
        },
        {
            icon: '👷',
            title: 'Technician Portal',
            description: 'View assigned tasks, update status, and complete work orders'
        },
        {
            icon: '⚡',
            title: 'Real-time Updates',
            description: 'Track complaint status and task progress in real-time'
        },
        {
            icon: '📈',
            title: 'Performance Metrics',
            description: 'View technician ratings and system analytics'
        }
    ];

    roles = [
        {
            icon: '👨‍💼',
            title: 'Administrator',
            description: 'Manage complaints, assign tasks to technicians, view reports and analytics',
            route: '/login'
        },
        {
            icon: '👷',
            title: 'Technician',
            description: 'View assigned tasks, update work status, and complete service orders',
            route: '/login'
        }
    ];
}
