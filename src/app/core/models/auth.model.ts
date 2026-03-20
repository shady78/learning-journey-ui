// export interface RegisterRequest {
//   fullName: string;
//   email: string;
//   password: string;
// }

// export interface LoginRequest {
//   email: string;
//   password: string;
// }

// export interface AuthResponse {
//   token: string;
//   fullName: string;
//   email: string;
//   userId: string;
//   expiresAt: string;
// }

// export interface CurrentUser {
//   userId: string;
//   fullName: string;
//   email: string;
//   token: string;
//   expiresAt: string;
// }






export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  preferredLanguage: string;
  preferredTheme: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  fullName: string;
  email: string;
  userId: string;
  expiresAt: string;
  preferredLanguage: string;
  preferredTheme: string;
  role: string;
  profileImageUrl?: string;
}

export interface CurrentUser {
  userId: string;
  fullName: string;
  email: string;
  token: string;
  expiresAt: string;
  preferredLanguage: string;
  preferredTheme: string;
  role: string;
  profileImageUrl?: string; 
}
