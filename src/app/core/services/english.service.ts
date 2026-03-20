import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, EnglishEntry,
  CreateEnglishEntryRequest, UpdateEnglishEntryRequest
} from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class EnglishService {
  private base = `${environment.apiUrl}/english`;
  constructor(private http: HttpClient) {}

  getByDate(date: string): Observable<ApiResponse<EnglishEntry | null>> {
    return this.http.get<ApiResponse<EnglishEntry | null>>(`${this.base}/${date}`);
  }

  getRecent(days = 30): Observable<ApiResponse<EnglishEntry[]>> {
    const params = new HttpParams().set('days', days);
    return this.http.get<ApiResponse<EnglishEntry[]>>(this.base, { params });
  }

  create(req: CreateEnglishEntryRequest): Observable<ApiResponse<EnglishEntry>> {
    return this.http.post<ApiResponse<EnglishEntry>>(this.base, req);
  }

  update(id: string, req: UpdateEnglishEntryRequest): Observable<ApiResponse<EnglishEntry>> {
    return this.http.put<ApiResponse<EnglishEntry>>(`${this.base}/${id}`, req);
  }

  delete(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${id}`);
  }
}
