import { TypeModule } from '@/types';
import modules from './modules';

const defaultModules: TypeModule = modules.modules;

const accountModules = (fetchedModules: TypeModule) => {
  if (!fetchedModules) {
    return defaultModules;
  }

  const result: TypeModule = { ...defaultModules };

  Object.entries(fetchedModules).forEach(([key, value]) => {
    result[key] = {
      ...(result[key] || {}),
      ...value
    };
  });

  return result;
};

export default accountModules;
