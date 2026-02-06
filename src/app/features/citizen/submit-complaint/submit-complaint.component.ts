import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ComplaintService } from '../../../core/services/complaint.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ComplaintCategory, CATEGORY_ICONS, CATEGORY_LABELS } from '../../../core/models/complaint.model';

@Component({
    selector: 'app-submit-complaint',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, LoadingSpinnerComponent],
    templateUrl: './submit-complaint.component.html',
    styleUrl: './submit-complaint.component.css'
})
export class SubmitComplaintComponent {
    private fb = inject(FormBuilder);
    private complaintService = inject(ComplaintService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    complaintForm: FormGroup;
    isLoading = signal(false);
    isSubmitted = signal(false);
    trackingNumber = signal('');
    selectedCategory = signal<ComplaintCategory | null>(null);
    selectedImages = signal<File[]>([]);
    imagePreviews = signal<string[]>([]);

    categories: { value: ComplaintCategory; label: string; icon: string }[] = [
        { value: 'POWER_OUTAGE', label: CATEGORY_LABELS.POWER_OUTAGE, icon: CATEGORY_ICONS.POWER_OUTAGE },
        { value: 'FAULTY_METER', label: CATEGORY_LABELS.FAULTY_METER, icon: CATEGORY_ICONS.FAULTY_METER },
        { value: 'VOLTAGE_FLUCTUATION', label: CATEGORY_LABELS.VOLTAGE_FLUCTUATION, icon: CATEGORY_ICONS.VOLTAGE_FLUCTUATION },
        { value: 'BILLING_ISSUE', label: CATEGORY_LABELS.BILLING_ISSUE, icon: CATEGORY_ICONS.BILLING_ISSUE },
        { value: 'STREET_LIGHT', label: CATEGORY_LABELS.STREET_LIGHT, icon: CATEGORY_ICONS.STREET_LIGHT },
        { value: 'TRANSFORMER_ISSUE', label: CATEGORY_LABELS.TRANSFORMER_ISSUE, icon: CATEGORY_ICONS.TRANSFORMER_ISSUE },
        { value: 'WIRE_DAMAGE', label: CATEGORY_LABELS.WIRE_DAMAGE, icon: CATEGORY_ICONS.WIRE_DAMAGE },
        { value: 'OTHER', label: CATEGORY_LABELS.OTHER, icon: CATEGORY_ICONS.OTHER }
    ];

    constructor() {
        this.complaintForm = this.fb.group({
            title: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(100)]],
            description: ['', [Validators.required, Validators.minLength(30), Validators.maxLength(1000)]],
            category: ['', [Validators.required]],
            location: ['', [Validators.required, Validators.minLength(10)]]
        });
    }

    selectCategory(category: ComplaintCategory): void {
        this.selectedCategory.set(category);
        this.complaintForm.patchValue({ category });
    }

    onFileSelect(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files) {
            const files = Array.from(input.files).slice(0, 5); // Max 5 images
            this.selectedImages.set(files);

            // Generate previews
            const previews: string[] = [];
            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    previews.push(e.target?.result as string);
                    this.imagePreviews.set([...previews]);
                };
                reader.readAsDataURL(file);
            });
        }
    }

    removeImage(index: number): void {
        const images = [...this.selectedImages()];
        const previews = [...this.imagePreviews()];
        images.splice(index, 1);
        previews.splice(index, 1);
        this.selectedImages.set(images);
        this.imagePreviews.set(previews);
    }

    onSubmit(): void {
        if (this.complaintForm.invalid) {
            this.complaintForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        const { title, description, category, location } = this.complaintForm.value;

        this.complaintService.createComplaint({
            title,
            description,
            category,
            location,
            images: this.selectedImages()
        }).subscribe({
            next: (complaint) => {
                this.isLoading.set(false);
                this.isSubmitted.set(true);
                this.trackingNumber.set(complaint.trackingNumber);
                this.notificationService.success('Complaint Submitted!', 'Your complaint has been registered successfully.');
            },
            error: (error) => {
                this.isLoading.set(false);
                const message = error?.error?.message || 'Failed to submit complaint. Please try again.';
                this.notificationService.error('Submission Failed', message);
            }
        });
    }

    submitAnother(): void {
        this.isSubmitted.set(false);
        this.trackingNumber.set('');
        this.selectedCategory.set(null);
        this.selectedImages.set([]);
        this.imagePreviews.set([]);
        this.complaintForm.reset();
    }

    get titleControl() { return this.complaintForm.get('title'); }
    get descriptionControl() { return this.complaintForm.get('description'); }
    get locationControl() { return this.complaintForm.get('location'); }
    get descriptionLength() { return this.descriptionControl?.value?.length || 0; }
}
