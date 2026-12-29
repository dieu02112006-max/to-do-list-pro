import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from './atlas-ui';
import { TaskFormContent, type TaskFormParams } from './task-form-content';
import { useResponsiveWidth } from '@/hooks/use-hydration';

const Context = createContext<((params?: TaskFormParams) => void) | null>(null);
export function TaskModalProvider({ children }: { children: ReactNode }) {
  const width = useResponsiveWidth();
  const [params, setParams] = useState<TaskFormParams | null>(null);
  const close = () => setParams(null);
  return <Context.Provider value={(options = {}) => setParams(options)}>
    {children}
    <Modal visible={params !== null} transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Đóng form" />
        <SafeAreaView style={[s.dialog, width < 600 && s.dialogSmall]} edges={['top', 'bottom', 'left', 'right']}>
          <View style={s.top}><Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Đóng"><Text style={s.close}>✕</Text></Pressable></View>
          {params && <TaskFormContent key={String(params.id ?? 'new')} params={params} onClose={close} />}
        </SafeAreaView>
      </KeyboardAvoidingView>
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
  dialogSmall: { height: '100%', maxHeight: '100%', borderRadius: 12 },
  top: { alignItems: 'flex-end', paddingHorizontal: 14, paddingTop: 10 },
  close: { fontSize: 22, fontWeight: '700', color: C.ink, padding: 4 },
});
