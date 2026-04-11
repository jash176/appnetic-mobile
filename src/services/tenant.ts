import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './apiClient';
import { transformTenantConfig } from './tenantTransformer';
import env from '../config/env';
import type { TenantConfig, TenantConfigResponse } from '../types';

const CACHE_KEY = `tenant-${env.TENANT_KEY}-config`;
const IS_DEV = env.APP_ENV === 'development';
const CACHE_TTL = IS_DEV ? 0 : 24 * 60 * 60 * 1000; // skip cache in dev, 24h in prod

export async function fetchTenantConfig(): Promise<TenantConfig> {
  // Check cache first
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) {
      const { config, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TTL) {
        return config as TenantConfig;
      }
    }
  } catch (error) {
    console.warn('Cache read failed:', error);
  }

  // Fetch from API and transform
  const response = await apiClient.get<TenantConfigResponse>(
    `/api/app/tenants/${env.TENANT_KEY}/config`
  );
  const config = transformTenantConfig(response);

  // Cache the transformed config
  try {
    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ config, timestamp: Date.now() })
    );
  } catch (error) {
    console.warn('Cache write failed:', error);
  }

  return config;
}

export async function refreshTenantConfig(): Promise<TenantConfig> {
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch {}
  return fetchTenantConfig();
}

export async function clearTenantCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.warn('Failed to clear tenant cache:', error);
  }
}
