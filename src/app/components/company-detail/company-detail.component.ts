import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Company } from '../../models/company';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-company-detail',
  templateUrl: './company-detail.component.html',
  styleUrls: ['./company-detail.component.css']
})
export class CompanyDetailComponent implements OnInit {
  company: Company | undefined;
  loading: boolean = true;
  error: string = '';
  returnRoute: string = '/dashboard'; // Default return route

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private companyService: CompanyService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    // Check query params for return route
    this.route.queryParams.subscribe(params => {
      this.returnRoute = params['returnTo'] || '/dashboard';
    });

    this.route.params.subscribe(params => {
      const id = +params['id'];
      this.loadCompany(id);
    });
  }

  loadCompany(id: number): void {
    this.loading = true;
    this.companyService.getCompanyById(id).subscribe({
      next: (company) => {
        if (company) {
          this.company = company;
        } else {
          this.error = 'Company not found';
          this.snackBar.open('Company not found', 'Close', { duration: 3000 });
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Error loading company';
        this.loading = false;
        this.snackBar.open('Error loading company', 'Close', { duration: 3000 });
      }
    });
  }

  editCompany(): void {
    if (this.company) {
      this.router.navigate(['/edit-company', this.company.companyId]);
    }
  }

  goBack(): void {
    this.router.navigate([this.returnRoute]);
  }

  deleteCompany(): void {
    if (this.company && confirm(`Are you sure you want to delete ${this.company.companyName}?`)) {
      this.companyService.deleteCompany(this.company.companyId).subscribe({
        next: () => {
          this.snackBar.open(`${this.company?.companyName} deleted successfully!`, 'Close', { duration: 3000 });
          this.router.navigate(['/companies']);
        },
        error: (error) => {
          console.error('Error deleting company:', error);
          this.snackBar.open('Error deleting company', 'Close', { duration: 3000 });
        }
      });
    }
  }
}