import { Component, OnInit } from '@angular/core';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  companies: Company[] = [];
  filteredCompanies: Company[] = [];
  isLoading: boolean = true;

  constructor(
    private companyService: CompanyService, 
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.isLoading = true;
    console.log('Dashboard: Loading companies...');
    this.companyService.getCompanies().subscribe({
      next: (companies) => {
        console.log('Dashboard: Companies loaded:', companies);
        this.companies = companies;
        this.filteredCompanies = companies;
        this.isLoading = false;
        console.log('Dashboard: isLoading set to false, filteredCompanies:', this.filteredCompanies);
      },
      error: (error) => {
        console.error('Dashboard: Error loading companies:', error);
        this.snackBar.open('Error loading companies', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase().trim();
    this.filteredCompanies = this.companies.filter(company =>
      company.companyName.toLowerCase().includes(filterValue) ||
      company.companyCEO.toLowerCase().includes(filterValue) ||
      company.companyStockPrice.toString().includes(filterValue)
    );
  }

  viewCompany(company: Company): void {
    console.log('Dashboard: View company clicked:', company);
    this.router.navigate(['/companies', company.companyId], { queryParams: { returnTo: '/dashboard' } });
  }

  editCompany(company: Company): void {
    console.log('Dashboard: Edit company clicked:', company);
    this.router.navigate(['/edit-company', company.companyId], { queryParams: { returnTo: '/dashboard' } });
  }

  deleteCompany(company: Company): void {
    console.log('Dashboard: Delete company clicked:', company);
    if (confirm(`Are you sure you want to delete ${company.companyName}?`)) {
      console.log('Dashboard: User confirmed deletion, calling service...');
      this.companyService.deleteCompany(company.companyId).subscribe({
        next: () => {
          console.log('Dashboard: Delete successful, reloading companies...');
          this.snackBar.open(`${company.companyName} deleted successfully!`, 'Close', { duration: 3000 });
          this.loadCompanies();
        },
        error: (error) => {
          console.error('Dashboard: Error deleting company:', error);
          this.snackBar.open('Error deleting company', 'Close', { duration: 3000 });
        }
      });
    } else {
      console.log('Dashboard: User cancelled deletion');
    }
  }

  addCompany(): void {
    this.router.navigate(['/add-company'], { queryParams: { returnTo: '/dashboard' } });
  }

  getCompanyInitials(companyName: string): string {
    return companyName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 3);
  }

  trackByCompanyId(index: number, company: Company): number {
    return company.companyId;
  }

  getAverageStockPrice(): number {
    if (this.filteredCompanies.length === 0) return 0;
    const total = this.filteredCompanies.reduce((sum, company) => sum + company.companyStockPrice, 0);
    return total / this.filteredCompanies.length;
  }

  getHighestStockPrice(): number {
    if (this.filteredCompanies.length === 0) return 0;
    return Math.max(...this.filteredCompanies.map(company => company.companyStockPrice));
  }
}
