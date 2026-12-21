import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/appStore';

export function useTasbih() {
  return useAppStore(
    useShallow((s) => ({
      tasbih: s.tasbih,
      vibration: s.settings.vibration,
      setTasbih: s.setTasbih,
      tap: s.tasbihTap,
      undo: s.tasbihUndo,
      reset: s.tasbihReset,
    })),
  );
}
