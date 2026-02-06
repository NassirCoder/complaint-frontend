import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ComplaintService } from '../../../core/services/complaint.service';
import { Complaint } from '../../../core/models/complaint.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { NotificationService } from '../../../core/services/notification.service';

interface Technician {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    rating: number;
    activeTasks: number;
}

@Component({
    selector: 'app-assign-technician',
    standalone: true,
    imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
    templateUrl: './assign-technician.component.html',
    styleUrl: './assign-technician.component.css'
})
export class AssignTechnicianComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private complaintService = inject(ComplaintService);
    private notificationService = inject(NotificationService);

    complaint = signal<Complaint | null>(null);
    technicians = signal<Technician[]>([]);
    selectedTechnician = signal<number | null>(null);
    isLoading = signal(true);
    isAssigning = signal(false);

    ngOnInit(): void {
        const complaintId = this.route.snapshot.paramMap.get('id');
        if (complaintId) {
            this.loadData(+complaintId);
        }
    }

    loadData(complaintId: number): void {
        this.isLoading.set(true);

        // Load complaint
        this.complaintService.getComplaintById(complaintId).subscribe({
            next: (complaint: Complaint) => {
                this.complaint.set(complaint);
            },
            error: () => {
                this.notificationService.error('Error', 'Complaint not found');
                this.router.navigate(['/admin/complaints']);
            }
        });

        // Load technicians (mock data for now)
        this.technicians.set([
            { id: 1, firstName: 'John', lastName: 'Mwamba', email: 'john@power.co.tz', rating: 4.8, activeTasks: 2 },
            { id: 2, firstName: 'Grace', lastName: 'Kimaro', email: 'grace@power.co.tz', rating: 4.9, activeTasks: 1 },
            { id: 3, firstName: 'Peter', lastName: 'Massawe', email: 'peter@power.co.tz', rating: 4.5, activeTasks: 3 },
            { id: 4, firstName: 'Anna', lastName: 'Lema', email: 'anna@power.co.tz', rating: 4.7, activeTasks: 0 }
        ]);
        this.isLoading.set(false);
    }

    selectTechnician(id: number): void {
        this.selectedTechnician.set(id);
    }

    assignTask(): void {
        const complaintId = this.complaint()?.id;
        const technicianId = this.selectedTechnician();

        if (!complaintId || !technicianId) return;

        this.isAssigning.set(true);

        // Simulate API call
        setTimeout(() => {
            this.notificationService.success('Assigned!', 'Technician has been assigned to this complaint');
            this.router.navigate(['/admin/complaints']);
            this.isAssigning.set(false);
        }, 1000);
    }

    getRatingStars(rating: number): string {
        return '⭐'.repeat(Math.round(rating));
    }
}
