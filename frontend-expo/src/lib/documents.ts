import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';
import { downloadUrl, sessionHeaders } from './api';

export async function pickDocument(): Promise<FormData | null> {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const body = new FormData();
  if (Platform.OS === 'web' && asset.file) body.append('file', asset.file, asset.name);
  else body.append('file', { uri: asset.uri, name: asset.name, type: asset.mimeType || 'application/octet-stream' } as unknown as Blob);
  return body;
}
export async function openDocument(id: number, name: string) {
  if (Platform.OS === 'web') {
    const response = await fetch(downloadUrl(id), { headers: sessionHeaders() });
    if (!response.ok) throw new Error('Không tải được tệp. Tệp có thể chưa tồn tại trên máy chủ.');
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else {
    const { File, Paths } = await import('expo-file-system');
    const Sharing = await import('expo-sharing');
    const safeName = name.replace(/[\\/:*?"<>|]/g, '_');
    const file = await File.downloadFileAsync(downloadUrl(id), new File(Paths.cache, id + '-' + safeName),
      { headers: sessionHeaders(), idempotent: true });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
    else await file.preview();
  }
}
