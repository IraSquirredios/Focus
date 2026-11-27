import { createContext } from 'react';
import { TypeAppAbility } from '@/types';

export const AbilityContext = createContext<TypeAppAbility | null>(null);