import type { Modifier } from '@dnd-kit/core';

/** Batasi drag hanya ke arah vertikal (tanpa dependensi @dnd-kit/modifiers). */
export const restrictToVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });
