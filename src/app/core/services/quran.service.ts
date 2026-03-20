import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, QuranEntry,
  CreateQuranEntryRequest, UpdateQuranEntryRequest
} from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class QuranService {
  private base = `${environment.apiUrl}/quran`;
  constructor(private http: HttpClient) {}

  getByDate(date: string): Observable<ApiResponse<QuranEntry | null>> {
    return this.http.get<ApiResponse<QuranEntry | null>>(`${this.base}/${date}`);
  }

  getRecent(days = 30): Observable<ApiResponse<QuranEntry[]>> {
    const params = new HttpParams().set('days', days);
    return this.http.get<ApiResponse<QuranEntry[]>>(this.base, { params });
  }

  create(req: CreateQuranEntryRequest): Observable<ApiResponse<QuranEntry>> {
    return this.http.post<ApiResponse<QuranEntry>>(this.base, req);
  }

  update(id: string, req: UpdateQuranEntryRequest): Observable<ApiResponse<QuranEntry>> {
    return this.http.put<ApiResponse<QuranEntry>>(`${this.base}/${id}`, req);
  }

  delete(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${id}`);
  }
}
