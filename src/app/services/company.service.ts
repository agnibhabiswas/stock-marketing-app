import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Company } from '../models/company';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = 'http://localhost:3001/companies';

  constructor(private http: HttpClient) { }

  // Get all companies
  getCompanies(): Observable<Company[]> {
    return this.http.get<Company[]>(this.apiUrl);
  }

  // Get company by ID
  getCompanyById(id: number): Observable<Company> {
    return this.http.get<Company>(`${this.apiUrl}/${id}`);
  }

  // Add new company
  addCompany(company: Partial<Company>): Observable<Company> {
    // First, get all companies to determine the next available ID
    return this.getCompanies().pipe(
      map(companies => {
        // Find the highest existing companyId
        const maxCompanyId = companies.length > 0 ? 
          Math.max(...companies.map(c => c.companyId || 0)) : 0;
        const nextCompanyId = maxCompanyId + 1;
        
        console.log('Existing companies:', companies);
        console.log('Max companyId found:', maxCompanyId);
        console.log('Next companyId will be:', nextCompanyId);
        
        // Create company with proper companyId
        const companyWithId = {
          companyId: nextCompanyId,
          companyName: company.companyName,
          companyStockPrice: company.companyStockPrice,
          companyCEO: company.companyCEO
        };
        
        console.log('Company to be posted:', companyWithId);
        return companyWithId;
      }),
      switchMap((companyWithId: any) => this.http.post<Company>(this.apiUrl, companyWithId))
    );
  }

  // Update company
  updateCompany(company: Company): Observable<Company> {
    return this.http.put<Company>(`${this.apiUrl}/${company.companyId}`, company);
  }

  // Delete company
  deleteCompany(companyId: number): Observable<void> {
    console.log(`deleteCompany called with companyId: ${companyId}`);
    // First, get all companies to find the one with matching companyId
    return this.getCompanies().pipe(
      map(companies => {
        console.log('All companies retrieved for deletion:', companies);
        const companyToDelete = companies.find(c => c.companyId === companyId);
        if (!companyToDelete) {
          console.error(`Company with companyId ${companyId} not found`);
          throw new Error(`Company with companyId ${companyId} not found`);
        }
        console.log('Company to delete found:', companyToDelete);
        // Extract the JSON server ID - it might be stored as any type
        const jsonServerId = (companyToDelete as any).id;
        console.log(`JSON server ID extracted: ${jsonServerId}`);
        return jsonServerId;
      }),
      switchMap((id: any) => {
        console.log(`Making DELETE request to: ${this.apiUrl}/${id}`);
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
      })
    );
  }
}