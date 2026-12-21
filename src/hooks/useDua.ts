import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/appStore';

export function useDua() {
  const duas = useAppStore((s) => s.duas);
  const actions = useAppStore(
    useShallow((s) => ({
      addDua: s.addDua,
      updateDua: s.updateDua,
      deleteDua: s.deleteDua,
      toggleFavorite: s.toggleFavorite,
      readDua: s.readDua,
    })),
  );
  return { duas, ...actions };
}
