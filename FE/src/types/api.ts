/**
 * Generic API Response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

/**
 * Paginated Response
 */
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * API Error Response
 */
export interface ApiError {
  success: false;
  error: string;
  message: string;
  statusCode: number;
  timestamp?: string;
  path?: string;
}

/**
 * Loading State
 */
export interface LoadingState {
  loading: boolean;
  error: string | null;
}

/**
 * Form State
 */
export interface FormState<T> extends LoadingState {
  data: T | null;
  isDirty: boolean;
  isValid: boolean;
}

/**
 * Filter Params
 */
export interface FilterParams {
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Type guard for API Error
 */
export const isApiError = (response: unknown): response is ApiError => {
  return (
    typeof response === 'object' &&
    response !== null &&
    'success' in response &&
    response.success === false &&
    'error' in response
  );
};

/**
 * Type guard for successful API Response
 */
export const isApiSuccess = <T>(response: unknown): response is ApiResponse<T> => {
  return (
    typeof response === 'object' &&
    response !== null &&
    'success' in response &&
    response.success === true
  );
};
