import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from './atlas-ui';
import { TaskFormContent, type TaskFormParams } from './task-form-content';

const Context = createContext<((params?: TaskFormParams) => void) | null>(null);
export function TaskModalProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useState<TaskFormParams | null>(null);
  const close = () => setParams(null);
  return <Context.Provider value={(options = {}) => setParams(options)}>
    {children}
    <Modal visible={params !== null} transparent animationType="fade" onRequestClose={close}>
      <View style={s.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Đóng form" />
        <SafeAreaView style={s.dialog}>
          <View style={s.top}><Text style={s.close} onPress={close} accessibilityRole="button">✕</Text></View>
          {params && <TaskFormContent key={String(params.id ?? 'new')} params={params} onClose={close} />}
        </SafeAreaView>
      </View>
    </Modal>
  </Context.Provider>;
}
export function useTaskModal() {
  const open = useContext(Context);
  if (!open) throw new Error('TaskModalProvider is required');
  return open;
}
const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(20, 35, 25, .48)', alignItems: 'center', justifyContent: 'center', padding: 12 },
  dialog: { width: '100%', maxWidth: 620, height: '88%', maxHeight: 850, backgroundColor: C.bg, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  top: { alignItems: 'flex-end', paddingHorizontal: 14, paddingTop: 10 },
  close: { fontSize: 22, fontWeight: '700', color: C.ink, padding: 4 },
});
