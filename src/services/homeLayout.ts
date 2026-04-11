import type { HomeLayoutData } from '../types';
import apiClient from './apiClient';

export async function getHomeLayout(): Promise<HomeLayoutData> {
  return apiClient.get<HomeLayoutData>('/api/app/home-layout');
}
