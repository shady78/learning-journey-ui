import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, TechnicalTopic,
  CreateTechnicalTopicRequest, UpdateTechnicalTopicRequest
} from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class TechnicalService {
  private base = `${environment.apiUrl}/technical`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<TechnicalTopic[]>> {
    return this.http.get<ApiResponse<TechnicalTopic[]>>(this.base);
  }

  getById(id: string): Observable<ApiResponse<TechnicalTopic>> {
    return this.http.get<ApiResponse<TechnicalTopic>>(`${this.base}/${id}`);
  }

  create(req: CreateTechnicalTopicRequest): Observable<ApiResponse<TechnicalTopic>> {
    return this.http.post<ApiResponse<TechnicalTopic>>(this.base, req);
  }

  update(id: string, req: UpdateTechnicalTopicRequest): Observable<ApiResponse<TechnicalTopic>> {
    return this.http.put<ApiResponse<TechnicalTopic>>(`${this.base}/${id}`, req);
  }

  delete(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${id}`);
  }
}
