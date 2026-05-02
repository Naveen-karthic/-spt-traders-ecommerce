export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  role: 'user' | 'admin';
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface RegisterData {
  name: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SendOTPData {
  email?: string;
  phoneNumber?: string;
}

export interface VerifyOTPData {
  email?: string;
  phoneNumber?: string;
  otp: string;
}

export interface APIError {
  error: string;
}
