const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function getHeaders(body?: unknown, extraHeaders?: HeadersInit, omitAuth = false): HeadersInit {
  const token = omitAuth ? null : localStorage.getItem('catovoluntarios_token');
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  // Solo agregar Content-Type: application/json si NO es FormData
  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (extraHeaders) {
    if (extraHeaders instanceof Headers) {
      extraHeaders.forEach((val, key) => {
        headers[key] = val;
      });
    } else if (Array.isArray(extraHeaders)) {
      extraHeaders.forEach(([key, val]) => {
        headers[key] = val;
      });
    } else {
      Object.assign(headers, extraHeaders);
    }
  }
  return headers;
}

async function requestResponse(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const esPostulacionPublica = endpoint === '/postulaciones' && options.method === 'POST';
  const response = await fetch(url, {
    ...options,
    headers: getHeaders(options.body, options.headers, esPostulacionPublica),
  });

  if (response.status === 401 && !endpoint.includes('/auth/login')) {
    localStorage.removeItem('catovoluntarios_token');
    localStorage.removeItem('catovoluntarios_user');
  }

  if (!response.ok) {
    let errorMsg = `Error ${response.status}: ${response.statusText}`;
    try {
      const errorJson = await response.json();
      if (errorJson.message) {
        errorMsg = Array.isArray(errorJson.message)
          ? errorJson.message.join(', ')
          : errorJson.message;
      }
    } catch {
      // Ignorar error al parsear cuerpo no JSON
    }
    throw new Error(errorMsg);
  }

  return response;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await requestResponse(endpoint, options);
  const text = await response.text();
  return (text ? JSON.parse(text) : {}) as T;
}

export interface ApiClientFn {
  <T>(endpoint: string, options?: RequestInit): Promise<T>;
  get<T>(endpoint: string, options?: RequestInit): Promise<T>;
  post<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T>;
  patch<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T>;
  put<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T>;
  delete<T>(endpoint: string, options?: RequestInit): Promise<T>;
  upload<T>(endpoint: string, formData: FormData, options?: RequestInit): Promise<T>;
  getBlob(endpoint: string): Promise<Blob>;
  baseUrl: string;
}

// Soporte dual: como función ejecutable (apiClient(endpoint, options)) y como cliente orientado a objetos (apiClient.get/post/patch/delete/upload)
export const apiClient: ApiClientFn = Object.assign(
  async function <T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return request<T>(endpoint, options);
  },
  {
    baseUrl: API_BASE_URL,
    async getBlob(endpoint: string) {
      return (await requestResponse(endpoint)).blob();
    },
    get<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
      return request<T>(endpoint, { ...options, method: 'GET' });
    },
    post<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
      const isFormData = body instanceof FormData;
      return request<T>(endpoint, {
        ...options,
        method: 'POST',
        body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      });
    },
    patch<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
      const isFormData = body instanceof FormData;
      return request<T>(endpoint, {
        ...options,
        method: 'PATCH',
        body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      });
    },
    put<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
      const isFormData = body instanceof FormData;
      return request<T>(endpoint, {
        ...options,
        method: 'PUT',
        body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      });
    },
    delete<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
      return request<T>(endpoint, { ...options, method: 'DELETE' });
    },
    upload<T>(endpoint: string, formData: FormData, options: RequestInit = {}): Promise<T> {
      return request<T>(endpoint, {
        ...options,
        method: 'POST',
        body: formData,
      });
    },
  },
);
