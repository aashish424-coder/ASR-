import { useQuery } from '@tanstack/react-query';
import { movieService } from '../services/movieService';
import { watchlistService } from '../services/watchlistService';

export const movieKeys = {
  all: ['movies'],
  trending: () => [...movieKeys.all, 'trending'],
  popular: () => [...movieKeys.all, 'popular'],
  topRated: () => [...movieKeys.all, 'topRated'],
  netflixOriginals: () => [...movieKeys.all, 'netflixOriginals'],
  discover: (genre) => [...movieKeys.all, 'discover', genre],
  detail: (id) => [...movieKeys.all, 'detail', id],
  search: (q) => [...movieKeys.all, 'search', q],
  row: (rowKey, genre) => [...movieKeys.all, 'row', rowKey, genre],
};

async function fetchRowResults(rowKey, genre) {
  switch (rowKey) {
    case 'trending': {
      const { data } = await movieService.getTrending();
      return data.results ?? [];
    }
    case 'popular': {
      const { data } = await movieService.getPopular();
      return data.results ?? [];
    }
    case 'topRated': {
      const { data } = await movieService.getTopRated();
      return data.results ?? [];
    }
    case 'netflix': {
      const { data } = await movieService.getNetflixOriginals();
      return data.results ?? [];
    }
    case 'discover': {
      const { data } = await movieService.discover({ genre });
      return data.results ?? [];
    }
    case 'continue': {
      const { data } = await watchlistService.getContinueWatching();
      return (data || []).map((h) => ({
        id: h.tmdb_id,
        title: h.title,
        poster_path: h.poster_path,
        backdrop_path: h.backdrop_path,
        progress: h.progress_percent,
        media_type: h.media_type,
      }));
    }
    default:
      return [];
  }
}

export function useMovieRow(rowKey, genre, enabled = true) {
  return useQuery({
    queryKey: movieKeys.row(rowKey, genre),
    queryFn: () => fetchRowResults(rowKey, genre),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useTrendingMovies() {
  return useMovieRow('trending');
}

export function usePopularMovies() {
  return useMovieRow('popular');
}

export function useMovieDetail(id) {
  return useQuery({
    queryKey: movieKeys.detail(id),
    queryFn: async () => {
      const { data } = await movieService.getMovieDetail(id);
      return data;
    },
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 30,
  });
}

export function useMovieSearch(query) {
  return useQuery({
    queryKey: movieKeys.search(query),
    queryFn: async () => {
      const { data } = await movieService.search(query);
      return data;
    },
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 5,
  });
}
