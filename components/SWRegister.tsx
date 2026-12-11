'use client';
import { useEffect } from 'react';
import { registerSW } from '@/lib/offline';

export default function SWRegister() {
  useEffect(() => { registerSW(); }, []);
  return null;
}
