export class Company {
  constructor(
    public companyId: number,
    public companyName: string,
    public companyStockPrice: number,
    public companyCEO: string,
    public companyLogo?: string
  ) {}
}