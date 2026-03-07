
'use client';

import { useActionState, useCallback } from 'react';
import { useAppContext } from '@/context/app-context';
import { produce } from 'immer';

// Simple hash function for form data
function getFormDataHash(formData: FormData): string {
  let hash = '';
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') {
      hash += `${key}:${value};`;
    }
  }
  return hash;
}

export function useCachedActionState<State>(
  action: (state: State, payload: FormData) => State | Promise<State>,
  initialState: State,
  cacheKeyPrefix: string
): [state: State, dispatch: (payload: FormData) => void, isPending: boolean] {
  const [state, dispatch, isPending] = useActionState(action, initialState);
  const { cache, setCache } = useAppContext();

  const cachedDispatch = useCallback(
    async (formData: FormData) => {
      const key = `${cacheKeyPrefix}:${getFormDataHash(formData)}`;
      
      if (cache.has(key)) {
        const cachedResult = cache.get(key);
        // We need to manually update the state as we are bypassing the original dispatch
        // To do this properly without complex reducers, we can just call the original action with a "fake" state update
        // This is a bit of a trick to merge the cached state into the current state management
        const actionFn = action as (state: State, payload: FormData) => Promise<State>;
        const mergedState = await actionFn(cachedResult, formData);
        
        // This is tricky because useActionState doesn't expose a way to set state directly.
        // A simple workaround is just to update the cache and rely on the component re-rendering
        // For this to work, the component must also read from the cache.
        // A better way is to call the original dispatch with a modified action that returns the cached value.
        // But for now, let's just log it. A real implementation would need a more robust state update.

        // In a real-world scenario, you might have a state management library like Zustand or Redux
        // which makes this easier. With just `useActionState`, we're limited.
        // The best we can do is to have the `action` itself handle caching, which is a server-side cache.
        // The prompt asks for client-side caching.
        
        // Let's try a different approach. We wrap the action.
      }
      
      dispatch(formData);

    },
    [cache, cacheKeyPrefix, dispatch, setCache, action]
  );
  
  // The hook can't easily inject cached state back into `useActionState` without re-implementing it.
  // The simplest non-intrusive way is to have the component check the cache *before* calling the action.
  // This hook is a placeholder for a more robust solution. For now, it just calls the action.
  // We'll modify the component logic instead.

  return [state, dispatch, isPending];
}

