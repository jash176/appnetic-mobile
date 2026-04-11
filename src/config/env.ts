import Constants from 'expo-constants';

const env = {
  TENANT_KEY: process.env.EXPO_PUBLIC_TENANT_KEY || 'demo-jewelry',
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.appnetic.com',
  APP_ENV: process.env.EXPO_PUBLIC_APP_ENV || 'development',
};

export default env;
