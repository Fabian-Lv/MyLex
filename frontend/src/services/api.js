import axios from 'axios';


export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const resolveApiUrl = (path) => {
  if (!path) return null;
  return path.startsWith('http') ? path : `${API_URL}${path}`;
};

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let activeRequests = 0;
let loadingTimeout = null;
let isRefreshing = false;
let failedQueue = [];

// To track which URL/mode caused the slow or AI request
let firstRequestUrl = null;
let activeAiMode = null;

function parseRequestData(data) {
  if (!data) return null;
  if (typeof data === 'object') return data;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return null;
}

export function detectLoaderMode(configOrUrl) {
  if (!configOrUrl) return 'server';
  const isString = typeof configOrUrl === 'string';
  const url = (isString ? configOrUrl : configOrUrl.url || '').toLowerCase();
  const params = !isString && configOrUrl.params ? configOrUrl.params : null;
  const data = !isString ? parseRequestData(configOrUrl.data) : null;

  if (
    url.includes('/evaluate') ||
    url.includes('/correct') ||
    url.includes('/analyze') ||
    url.includes('/grammar-check') ||
    url.includes('/grammar/analyze') ||
    url.includes('/grammar/use-of-english/validate')
  ) {
    return 'correcting';
  }

  // Grammar Practice only uses AI when mode === 'ai'
  if (url.includes('/grammar/generate-exercises')) {
    return data?.mode === 'ai' ? 'generating' : 'server';
  }

  // Reading/Listening only use AI when mode=ai
  if (url.includes('/exam/reading/') || url.includes('/exam/listening/')) {
    const isAiParam = params?.mode === 'ai' || url.includes('mode=ai');
    return isAiParam ? 'generating' : 'server';
  }

  if (
    url.includes('/api/ai/') ||
    url.includes('/generate') ||
    url.includes('mode=ai') ||
    params?.mode === 'ai' ||
    data?.mode === 'ai' ||
    url.includes('/transcribe') ||
    url.includes('/how-to-say') ||
    url.includes('/pronunciation-help') ||
    url.includes('/grammar-summary') ||
    url.includes('/icebreaker')
  ) {
    return 'generating';
  }

  return 'server';
}

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

api.interceptors.request.use((config) => {
  if (config.skipGlobalLoader) {
    return config;
  }
  activeRequests++;
  const reqMode = detectLoaderMode(config);

  if (reqMode === 'generating' || reqMode === 'correcting') {
    activeAiMode = reqMode;
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
      loadingTimeout = null;
    }
    window.dispatchEvent(
      new CustomEvent('api:slow_request', { detail: { url: config.url, mode: reqMode } })
    );
  } else if (activeRequests === 1 && !activeAiMode) {
    firstRequestUrl = config.url;
    loadingTimeout = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent('api:slow_request', { detail: { url: firstRequestUrl, mode: 'server' } })
      );
    }, 3000); // 3 segundos para considerar que el backend está demorando (cold start)
  }
  return config;
}, (error) => {
  if (error?.config?.skipGlobalLoader) {
    return Promise.reject(error);
  }
  activeRequests--;
  if (activeRequests <= 0) {
    activeRequests = 0;
    firstRequestUrl = null;
    activeAiMode = null;
    clearTimeout(loadingTimeout);
    loadingTimeout = null;
    window.dispatchEvent(new Event('api:request_finished'));
  }
  return Promise.reject(error);
});

const handleResponseOrError = (config) => {
  if (config?.skipGlobalLoader) return;
  activeRequests--;
  if (activeRequests <= 0) {
    activeRequests = 0;
    firstRequestUrl = null;
    activeAiMode = null;
    clearTimeout(loadingTimeout);
    loadingTimeout = null;
    window.dispatchEvent(new Event('api:request_finished'));
  }
};

api.interceptors.response.use(
  (response) => {
    handleResponseOrError(response.config);
    return response;
  },
  async (error) => {
    handleResponseOrError(error.config);
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/auth/login') &&
      !originalRequest.url.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        return new Promise(function(resolve, reject) {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest._retry = true;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        await api.post('/auth/refresh');
        processQueue(null, null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        window.dispatchEvent(new Event('auth:logout'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    if (error.response?.status === 429) {
      const detailMsg = error.response.data?.detail || '';
      // Only show premium modal if it's a plan limit, not a generic rate limit (slowapi/cloudflare)
      const isPlanLimit = detailMsg.toLowerCase().includes('límite') || detailMsg.toLowerCase().includes('plan') || detailMsg.toLowerCase().includes('limit');
      
      if (isPlanLimit || !detailMsg.toLowerCase().includes('rate limit')) {
        window.dispatchEvent(new CustomEvent('limit:exceeded', { detail: detailMsg || 'You have reached your plan limit.' }));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
