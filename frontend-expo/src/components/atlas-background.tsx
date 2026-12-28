import { type ReactNode } from 'react';
import { ImageBackground } from 'react-native';

export function AtlasBackground({ children }: { children: ReactNode }) {
  return <ImageBackground source={require('@/assets/images/atlas-dots.png')} resizeMode="repeat"
    style={{ flex: 1, backgroundColor: '#efede4' }}>{children}</ImageBackground>;
}
