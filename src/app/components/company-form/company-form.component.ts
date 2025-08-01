import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Company } from '../../models/company';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-company-form',
  templateUrl: './company-form.component.html',
  styleUrls: ['./company-form.component.css']
})
export class CompanyFormComponent implements OnInit {
  companyForm: FormGroup;
  isEditMode: boolean = false;
  companyId: number | null = null;
  loading: boolean = false;
  error: string = '';
  returnRoute: string = '/dashboard'; // Default return route
  isFromDashboard: boolean = false; // Track if user came from dashboard

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.companyForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      companyStockPrice: ['', [Validators.required, Validators.min(0.01)]],
      companyCEO: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    // Check query params for return route
    this.route.queryParams.subscribe(params => {
      this.returnRoute = params['returnTo'] || '/dashboard';
      this.isFromDashboard = this.returnRoute === '/dashboard';
    });

    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.isEditMode = true;
        this.companyId = +id;
        this.loadCompany(this.companyId);
      }
    });
  }

  loadCompany(id: number): void {
    this.loading = true;
    this.companyService.getCompanyById(id).subscribe({
      next: (company) => {
        if (company) {
          this.companyForm.patchValue({
            companyName: company.companyName,
            companyStockPrice: company.companyStockPrice,
            companyCEO: company.companyCEO
          });
        } else {
          this.error = 'Company not found';
          this.snackBar.open('Company not found', 'Close', { duration: 3000 });
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error loading company';
        this.loading = false;
        console.error('Error loading company:', error);
        this.snackBar.open('Error loading company', 'Close', { duration: 3000 });
      }
    });
  }

  onSaveClick(): void {
    console.log('Save button clicked!');
    console.log('Form valid before submit:', this.companyForm.valid);
  }

  onSubmit(): void {
    console.log('Form submitted');
    console.log('Form valid:', this.companyForm.valid);
    console.log('Form value:', this.companyForm.value);
    console.log('Form errors:', this.getFormErrors());
    
    if (this.companyForm.valid) {
      this.loading = true;
      this.error = ''; // Clear any previous errors
      const formValue = this.companyForm.value;
      
      if (this.isEditMode && this.companyId) {
        // For editing existing company
        const company = new Company(
          this.companyId,
          formValue.companyName,
          formValue.companyStockPrice,
          formValue.companyCEO
        );
        
        console.log('Updating company:', company);
        this.companyService.updateCompany(company).subscribe({
          next: (updatedCompany) => {
            console.log('Company updated successfully:', updatedCompany);
            this.loading = false;
            this.snackBar.open('Company updated successfully!', 'Close', { duration: 3000 });
            this.router.navigate([this.returnRoute]);
          },
          error: (error) => {
            this.error = 'Error updating company';
            this.loading = false;
            console.error('Error updating company:', error);
            this.snackBar.open('Error updating company', 'Close', { duration: 3000 });
          }
        });
      } else {
        // For adding new company - don't include companyId, let JSON server auto-generate id
        const newCompanyData = {
          companyName: formValue.companyName,
          companyStockPrice: formValue.companyStockPrice,
          companyCEO: formValue.companyCEO
        };
        
        console.log('Adding new company:', newCompanyData);
        this.companyService.addCompany(newCompanyData as any).subscribe({
          next: (newCompany) => {
            console.log('Company added successfully:', newCompany);
            this.loading = false;
            this.snackBar.open('Company added successfully!', 'Close', { duration: 3000 });
            this.router.navigate([this.returnRoute]);
          },
          error: (error) => {
            this.error = 'Error adding company';
            this.loading = false;
            console.error('Error adding company:', error);
            this.snackBar.open('Error adding company', 'Close', { duration: 3000 });
          }
        });
      }
    } else {
      console.log('Form is invalid, marking all fields as touched');
      this.markFormGroupTouched();
      this.snackBar.open('Please fill all required fields correctly', 'Close', { duration: 3000 });
    }
  }

  getFormErrors(): any {
    let formErrors: any = {};
    Object.keys(this.companyForm.controls).forEach(key => {
      const controlErrors = this.companyForm.get(key)?.errors;
      if (controlErrors) {
        formErrors[key] = controlErrors;
      }
    });
    return formErrors;
  }

  markFormGroupTouched(): void {
    Object.keys(this.companyForm.controls).forEach(key => {
      const control = this.companyForm.get(key);
      control?.markAsTouched();
    });
  }

  cancel(): void {
    this.router.navigate([this.returnRoute]);
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  getErrorMessage(controlName: string): string {
    const control = this.companyForm.get(controlName);
    if (control?.hasError('required')) {
      return `${this.getFieldDisplayName(controlName)} is required`;
    }
    if (control?.hasError('minlength')) {
      return `${this.getFieldDisplayName(controlName)} must be at least ${control.errors?.['minlength'].requiredLength} characters`;
    }
    if (control?.hasError('min')) {
      return `${this.getFieldDisplayName(controlName)} must be greater than 0`;
    }
    return '';
  }

  getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      companyName: 'Company Name',
      companyStockPrice: 'Stock Price',
      companyCEO: 'CEO'
    };
    return displayNames[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.companyForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Getter methods for preview values
  get previewCompanyName(): string {
    return this.companyForm.get('companyName')?.value || 'N/A';
  }

  get previewCompanyCEO(): string {
    return this.companyForm.get('companyCEO')?.value || 'N/A';
  }

  get previewStockPrice(): string {
    const price = this.companyForm.get('companyStockPrice')?.value;
    return price ? `$${Number(price).toFixed(2)}` : '$0.00';
  }
}