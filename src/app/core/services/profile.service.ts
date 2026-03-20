import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.model';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  bio?: string;
  profileImageUrl?: string;
  preferredLanguage: string;
  preferredTheme: string;
  createdAt: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  bio?: string;
  profileImageUrl?: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ChangeEmailRequest {
  newEmail: string;
  currentPassword: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private base = `${environment.apiUrl}/profile`;
  constructor(private http: HttpClient) {}

  getProfile(): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(this.base);
  }

  updateProfile(req: UpdateProfileRequest): Observable<ApiResponse<UserProfile>> {
    return this.http.put<ApiResponse<UserProfile>>(this.base, req);
  }

  changePassword(req: ChangePasswordRequest): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/change-password`, req);
  }

  changeEmail(req: ChangeEmailRequest): Observable<ApiResponse<UserProfile>> {
    return this.http.put<ApiResponse<UserProfile>>(`${this.base}/change-email`, req);
  }
}
