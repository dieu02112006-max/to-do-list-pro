import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');
const key = 'mach_atlas_session';
let token: string | null = null;

export async function readSession() {
  if (Platform.OS === 'web') {
    token = typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } else {
    token = await SecureStore.getItemAsync(key);
  }
  return token;
}
export async function saveSession(value: string | null) {
  token = value;
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      if (value) localStorage.setItem(key, value); else localStorage.removeItem(key);
    }
  } else if (value) {
    await SecureStore.setItemAsync(key, value);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body !== undefined && !multipart ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body === undefined ? undefined : multipart ? body as FormData : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Không kết nối được Laravel. Kiểm tra địa chỉ API và kết nối mạng.', 0);
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const first = data?.errors ? Object.values(data.errors).flat()[0] : null;
    throw new ApiError(String(first || data?.message || 'Không thể xử lý yêu cầu.'), response.status);
  }
  return data as T;
}
export function downloadUrl(id: number) {
  return API_URL + '/documents/' + id + '/download';
}
export function sessionHeaders(): Record<string, string> {
  return token ? { Authorization: 'Bearer ' + token, Accept: 'application/json' } : { Accept: 'application/json' };
}
