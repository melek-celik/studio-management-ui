import { useContext } from 'react';
import StudioContext from './studioContext.js';

export default function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio, StudioProvider içinde kullanılmalı');
  return ctx;
}
