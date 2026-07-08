import apiClient from './apiClient';

export const movieEndpoints = {
  health: '/health/',
  trending: '/trending/',
  popular: '/popular/',
  topRated: '/movies/top_rated/',
  nowPlaying: '/movies/now_playing/',
  netflixOriginals: '/netflix-originals/',
  discover: (params) => ({ url: '/discover/', params }),
  movieDetail: (id) => `/movie/${id}/`,
  tvDetail: (id) => `/tv/${id}/`,
  search: (query) => ({ url: '/search/', params: { q: query } }),
  genres: '/genres/',
  top10: '/top-10/',
};

export const movieService = {
  health: () => apiClient.get(movieEndpoints.health),
  getTrending: () => apiClient.get(movieEndpoints.trending),
  getPopular: () => apiClient.get(movieEndpoints.popular),
  getTopRated: () => apiClient.get(movieEndpoints.topRated),
  getNowPlaying: () => apiClient.get(movieEndpoints.nowPlaying),
  getNetflixOriginals: () => apiClient.get(movieEndpoints.netflixOriginals),
  discover: (params = {}) => apiClient.get('/discover/', { params }),
  getMovieDetail: (id) => apiClient.get(movieEndpoints.movieDetail(id)),
  getTvDetail: (id) => apiClient.get(movieEndpoints.tvDetail(id)),
  search: (query) => apiClient.get('/search/', { params: { q: query } }),
  getGenres: () => apiClient.get(movieEndpoints.genres),
  getTop10: () => apiClient.get(movieEndpoints.top10),
};
