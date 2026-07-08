import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './apiClient';

export const watchlistKeys = {
  all: ['watchlist'],
  items: () => [...watchlistKeys.all, 'items'],
  check: (tmdbId, mediaType) => [...watchlistKeys.all, 'check', tmdbId, mediaType],
  history: () => [...watchlistKeys.all, 'history'],
  continue: () => [...watchlistKeys.all, 'continue'],
};

export const watchlistService = {
  getItems: () => apiClient.get('/watchlist/items/'),
  addItem: (payload) => apiClient.post('/watchlist/items/', payload),
  removeItem: (id) => apiClient.delete(`/watchlist/items/${id}/`),
  toggle: (payload) => apiClient.post('/watchlist/items/toggle/', payload),
  check: (tmdbId, mediaType = 'movie') =>
    apiClient.get('/watchlist/items/check/', { params: { tmdb_id: tmdbId, media_type: mediaType } }),
  getContinueWatching: () => apiClient.get('/watchlist/history/continue_watching/'),
  upsertHistory: (payload) => apiClient.post('/watchlist/history/', payload),
};

export const profileService = {
  getSummary: () => apiClient.get('/profile/'),
};

export function useWatchlist() {
  return useQuery({
    queryKey: watchlistKeys.items(),
    queryFn: async () => {
      const { data } = await watchlistService.getItems();
      return Array.isArray(data) ? data : data.results ?? [];
    },
  });
}

export function useWatchlistCheck(tmdbId, mediaType = 'movie', enabled = true) {
  return useQuery({
    queryKey: watchlistKeys.check(tmdbId, mediaType),
    queryFn: async () => {
      const { data } = await watchlistService.check(tmdbId, mediaType);
      return data.in_watchlist;
    },
    enabled: enabled && Boolean(tmdbId),
  });
}

export function useToggleWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => watchlistService.toggle(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: watchlistKeys.all });
    },
  });
}

export function useContinueWatching(enabled = true) {
  return useQuery({
    queryKey: watchlistKeys.continue(),
    queryFn: async () => {
      const { data } = await watchlistService.getContinueWatching();
      return data;
    },
    enabled,
  });
}

export function useProfileSummary() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await profileService.getSummary();
      return data;
    },
  });
}
