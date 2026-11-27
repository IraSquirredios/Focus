/* eslint-disable react-hooks/exhaustive-deps */
import { PropsWithChildren, useMemo } from 'react';
import { createMongoAbility } from '@casl/ability';
import { AbilityContext } from '@/security/AbilityContext';
import { defineAbilityForUser } from '@/security/ability';
import { useAppSelector } from '@/hooks';
import { useVisibilityConfig } from '@/customHooks/useVisibilityConfig';

export const AppProviders = ({ children }: PropsWithChildren) => {
  const user = useAppSelector((state) => state.user);
  const { config } = useVisibilityConfig();

  const ability = useMemo(() => {
    return config ? defineAbilityForUser(config) : createMongoAbility();
  }, [config, user]);

  if (!config) {
    return null;
  }

  return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>;
};
