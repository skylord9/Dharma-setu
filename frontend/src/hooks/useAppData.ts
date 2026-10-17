import { useTaskManager } from './useTaskManager';
import { useYatraPlan } from './useYatraPlan';

/**
 * Unified application data hook combining task/category management and yatra planning.
 * Composes focused hooks `useTaskManager` and `useYatraPlan`.
 */
export const useAppData = () => {
  const taskManager = useTaskManager();
  const yatraPlanner = useYatraPlan();

  return {
    ...taskManager,
    ...yatraPlanner,
  };
};
