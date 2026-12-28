import { type ReactNode } from 'react';

export function AtlasBackground({ children }: { children: ReactNode }) {
  return <div style={{
    display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0,
    backgroundColor: '#efede4',
    backgroundImage: 'radial-gradient(circle, #c4c6b8 1px, transparent 1.2px)',
    backgroundSize: '16px 16px',
  }}>{children}</div>;
}
