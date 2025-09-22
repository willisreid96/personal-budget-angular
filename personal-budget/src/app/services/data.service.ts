import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface BudgetData {
  title: string;
  budget: number;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private apiUrl = 'http://localhost:3000/budget';
  private budgetDataCache: BudgetData[] = [];
  private budgetDataSubject = new BehaviorSubject<BudgetData[]>([]);
  public budgetData$ = this.budgetDataSubject.asObservable();

  constructor(private http: HttpClient) { }

  getBudgetData(): Observable<BudgetData[]> {
    // If we have cached data, return it
    if (this.budgetDataCache.length > 0) {
      console.log('Returning cached budget data');
      return of(this.budgetDataCache);
    }

    // Otherwise, make the HTTP call
    console.log('Fetching budget data from server');
    return this.http.get<BudgetData[]>(this.apiUrl).pipe(
      tap((data: BudgetData[]) => {
        // Cache the data
        this.budgetDataCache = data;
        this.budgetDataSubject.next(data);
        console.log('Budget data cached successfully');
      }),
      catchError(this.handleError<BudgetData[]>('getBudgetData', this.getDefaultData()))
    );
  }

  // Method to clear cache if needed
  clearCache(): void {
    this.budgetDataCache = [];
    this.budgetDataSubject.next([]);
    console.log('Budget data cache cleared');
  }

  // Method to check if cache is empty
  isCacheEmpty(): boolean {
    return this.budgetDataCache.length === 0;
  }

  // Get cached data directly (synchronous)
  getCachedData(): BudgetData[] {
    return this.budgetDataCache;
  }

  private getDefaultData(): BudgetData[] {
    return [
      { title: 'Groceries', budget: 300 },
      { title: 'Entertainment', budget: 150 },
      { title: 'Utilities', budget: 200 },
      { title: 'Transportation', budget: 250 },
      { title: 'Savings', budget: 400 }
    ];
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed:`, error);
      // Cache the default data when there's an error
      if (operation === 'getBudgetData' && this.budgetDataCache.length === 0) {
        this.budgetDataCache = result as BudgetData[];
        this.budgetDataSubject.next(this.budgetDataCache);
      }
      return of(result as T);
    };
  }
}
