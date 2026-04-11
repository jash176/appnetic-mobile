import apiClient from './apiClient';
import type { AuthResponse, User } from '../types';

export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiClient.post<AuthResponse>('/api/auth/login', { email, password });
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  return apiClient.post<AuthResponse>('/api/auth/register', { name, email, password });
}

export async function createGuestSession(
  email: string,
  sessionToken: string
): Promise<{ userId: string }> {
  return apiClient.post<{ userId: string }>('/api/auth/guest', {
    email,
    session_token: sessionToken,
  });
}

export async function getProfile(): Promise<User> {
  return apiClient.get<User>('/api/profile');
}

export async function updateProfile(updates: Partial<User>): Promise<User> {
  return apiClient.put<User>('/api/profile', updates);
}
