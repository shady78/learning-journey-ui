import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, WeeklyReview,
  CreateWeeklyReviewRequest, UpdateWeeklyReviewRequest
} from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class WeeklyReviewService {
  private base = `${environment.apiUrl}/weekly-review`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<WeeklyReview[]>> {
    return this.http.get<ApiResponse<WeeklyReview[]>>(this.base);
  }

  getCurrentWeek(): Observable<ApiResponse<WeeklyReview | null>> {
    return this.http.get<ApiResponse<WeeklyReview | null>>(`${this.base}/current`);
  }

  getById(id: string): Observable<ApiResponse<WeeklyReview>> {
    return this.http.get<ApiResponse<WeeklyReview>>(`${this.base}/${id}`);
  }

  create(req: CreateWeeklyReviewRequest): Observable<ApiResponse<WeeklyReview>> {
    return this.http.post<ApiResponse<WeeklyReview>>(this.base, req);
  }

  update(id: string, req: UpdateWeeklyReviewRequest): Observable<ApiResponse<WeeklyReview>> {
    return this.http.put<ApiResponse<WeeklyReview>>(`${this.base}/${id}`, req);
  }

  delete(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${id}`);
  }
}
