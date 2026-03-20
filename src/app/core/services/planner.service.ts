import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, CreateTaskRequest, DailyTask, UpdateTaskRequest } from '../models/api.model';

export interface CreateTaskWithRecurrenceRequest extends CreateTaskRequest {
  recurrenceType?: string;
  recurrenceDays?: number;
}

@Injectable({ providedIn: 'root' })
export class PlannerService {
  private base = `${environment.apiUrl}/planner`;
  constructor(private http: HttpClient) {}

  // ── Daily tasks ───────────────────────────────────────────────────────────

  getByDate(date: string): Observable<ApiResponse<DailyTask[]>> {
    return this.http.get<ApiResponse<DailyTask[]>>(`${this.base}/${date}`);
  }

  create(req: CreateTaskWithRecurrenceRequest): Observable<ApiResponse<DailyTask>> {
    return this.http.post<ApiResponse<DailyTask>>(this.base, req);
  }

  update(id: string, req: UpdateTaskRequest): Observable<ApiResponse<DailyTask>> {
    return this.http.put<ApiResponse<DailyTask>>(`${this.base}/${id}`, req);
  }

  delete(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${id}`);
  }

  toggleComplete(task: DailyTask): Observable<ApiResponse<DailyTask>> {
    return this.update(task.id, { isCompleted: !task.isCompleted });
  }

  // ── Quick add (today, from dashboard) ────────────────────────────────────

  quickAdd(title: string, category = 'routine'): Observable<ApiResponse<DailyTask>> {
    return this.http.post<ApiResponse<DailyTask>>(`${this.base}/quick-add`, { title, category });
  }

  // ── Templates ─────────────────────────────────────────────────────────────

  getTemplates(): Observable<any> {
    return this.http.get<any>(`${this.base}/templates`);
  }

  createTemplate(name: string, items: { title: string; category: string }[]): Observable<any> {
    return this.http.post<any>(`${this.base}/templates`, {
      name,
      items: items.map((item, idx) => ({ ...item, sortOrder: idx }))
    });
  }

  deleteTemplate(templateId: string): Observable<any> {
    return this.http.delete<any>(`${this.base}/templates/${templateId}`);
  }

  applyTemplate(templateId: string, date: string): Observable<any> {
    return this.http.post<any>(`${this.base}/templates/${templateId}/apply`, { date });
  }

  saveDayAsTemplate(date: string, templateName: string): Observable<any> {
    return this.http.post<any>(`${this.base}/templates/save-day`, { date, templateName });
  }
}
