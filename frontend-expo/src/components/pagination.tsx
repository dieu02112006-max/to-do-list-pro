import { useState } from 'react';
import { View, Text } from 'react-native';
import { Button, ui } from './atlas-ui';

export function usePage<T>(items: T[], size = 10) {
  const [requested, setPage] = useState(0);
  const count = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(requested, count - 1);
  return { items: items.slice(page * size, (page + 1) * size), page, count, setPage };
}

export function PageControls({ page, count, setPage }: {
  page: number; count: number; setPage: (page: number) => void;
}) {
  if (count <= 1) return null;
  return <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
    <Button label="‹ Trước" secondary onPress={() => setPage(Math.max(0, page - 1))} />
    <Text style={ui.subtitle}>Trang {page + 1} / {count}</Text>
    <Button label="Sau ›" secondary onPress={() => setPage(Math.min(count - 1, page + 1))} />
  </View>;
}
