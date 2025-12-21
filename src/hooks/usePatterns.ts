import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

export interface PatternFilter {
  game?: 'acnl' | 'acnh';
  author?: string;
  tags?: string[];
  limit?: number;
}

/**
 * Validate a pattern event
 */
function validatePatternEvent(event: NostrEvent): boolean {
  if (event.kind !== 30587) return false;
  
  const dTag = event.tags.find(([name]) => name === 'd')?.[1];
  const titleTag = event.tags.find(([name]) => name === 'title')?.[1];
  const gameTag = event.tags.find(([name]) => name === 'game')?.[1];
  
  if (!dTag || !titleTag || !gameTag) return false;
  if (gameTag !== 'acnl' && gameTag !== 'acnh') return false;
  if (!event.content || event.content.length === 0) return false;
  
  return true;
}

/**
 * Hook to query Animal Crossing patterns
 */
export function usePatterns(filter: PatternFilter = {}) {
  const { nostr } = useNostr();
  
  return useQuery({
    queryKey: ['patterns', filter],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      // Build Nostr filter
      const nostrFilter: {
        kinds: number[];
        authors?: string[];
        '#game'?: string[];
        '#t'?: string[];
        limit: number;
      } = {
        kinds: [30587],
        limit: filter.limit || 50,
      };
      
      if (filter.author) {
        nostrFilter.authors = [filter.author];
      }
      
      if (filter.game) {
        nostrFilter['#game'] = [filter.game];
      }
      
      if (filter.tags && filter.tags.length > 0) {
        nostrFilter['#t'] = filter.tags;
      }
      
      const events = await nostr.query([nostrFilter], { signal });
      
      // Filter and validate events
      return events.filter(validatePatternEvent);
    },
  });
}

/**
 * Hook to query a single pattern by identifier
 */
export function usePattern(author: string, identifier: string) {
  const { nostr } = useNostr();
  
  return useQuery({
    queryKey: ['pattern', author, identifier],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      const events = await nostr.query([{
        kinds: [30587],
        authors: [author],
        '#d': [identifier],
        limit: 1,
      }], { signal });
      
      if (events.length === 0) return null;
      
      const event = events[0];
      return validatePatternEvent(event) ? event : null;
    },
    enabled: !!author && !!identifier,
  });
}

/**
 * Hook to query patterns by the current user
 */
export function useMyPatterns() {
  const { nostr } = useNostr();
  
  return useQuery({
    queryKey: ['my-patterns'],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      const events = await nostr.query([{
        kinds: [30587],
        limit: 100,
      }], { signal });
      
      return events.filter(validatePatternEvent);
    },
  });
}
