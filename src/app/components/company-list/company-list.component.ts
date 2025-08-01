import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Company } from '../../models/company';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.component.html',
  styleUrls: ['./company-list.component.css']
})
export class CompanyListComponent implements OnInit {
  displayedColumns: string[] = ['companyId', 'companyName', 'companyStockPrice', 'companyCEO', 'actions'];
  dataSource: MatTableDataSource<Company>;
  filterValue: string = '';
  currentPageSize: number = 5;
  pageSizeOptions: number[] = [5, 10, 25, 50];
  Math = Math; // Make Math available in template
  isPageSizeDropdownOpen: boolean = false;
  companies: Company[] = [];

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('paginator') paginator!: MatPaginator;

  constructor(
    private companyService: CompanyService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.dataSource = new MatTableDataSource<Company>([]);
  }

  ngOnInit(): void {
    this.loadCompanies();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    
    // Set initial page size
    if (this.paginator) {
      this.paginator.pageSize = this.currentPageSize;
    }
  }

  loadCompanies(): void {
    this.companyService.getCompanies().subscribe({
      next: (companies) => {
        this.companies = companies;
        this.dataSource.data = companies;
        
        // Preserve current page size settings
        if (this.paginator) {
          this.paginator.pageSize = this.currentPageSize;
          this.paginator.firstPage();
        }
      },
      error: () => {
        this.snackBar.open('Error loading companies', 'Close', { duration: 3000 });
      }
    });
  }
  viewDetails(company: Company): void {
    this.viewCompany(company);
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.filterValue = filterValue;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  addCompany(): void {
    this.router.navigate(['/add-company'], { queryParams: { returnTo: '/companies' } });
  }

  editCompany(company: Company): void {
    this.router.navigate(['/edit-company', company.companyId], { queryParams: { returnTo: '/companies' } });
  }

  viewCompany(company: Company): void {
    this.router.navigate(['/companies', company.companyId], { queryParams: { returnTo: '/companies' } });
  }

  deleteCompany(company: Company): void {
    console.log('Delete button clicked for company:', company);
    if (confirm(`Are you sure you want to delete ${company.companyName}?`)) {
      console.log('User confirmed deletion, calling service...');
      this.companyService.deleteCompany(company.companyId).subscribe({
        next: () => {
          console.log('Delete successful, reloading companies...');
          this.snackBar.open(`${company.companyName} deleted successfully!`, 'Close', { duration: 3000 });
          this.loadCompanies();
        },
        error: (error) => {
          console.error('Error deleting company:', error);
          this.snackBar.open('Error deleting company', 'Close', { duration: 3000 });
        }
      });
    } else {
      console.log('User cancelled deletion');
    }
  }

  onPageSizeChange(event: any): void {
    this.currentPageSize = event.value;
    if (this.paginator) {
      this.paginator.pageSize = this.currentPageSize;
      this.paginator.firstPage();
      
      // Force update the data source to reflect the new page size
      this.dataSource._updateChangeSubscription();
    }
  }

  togglePageSizeDropdown(): void {
    this.isPageSizeDropdownOpen = !this.isPageSizeDropdownOpen;
  }

  selectPageSize(size: number): void {
    this.currentPageSize = size;
    this.isPageSizeDropdownOpen = false;
    if (this.paginator) {
      this.paginator.pageSize = size;
      this.paginator.firstPage();
      
      // Force update the data source to reflect the new page size
      this.dataSource._updateChangeSubscription();
    }
  }
}