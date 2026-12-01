/**
 * Standardized, type-safe API response payloads with static factory methods.
 */

export type ApiError = Error & {
  statusCode: number;
  code: string;
  details?: unknown;
};

const getErrorCode = (statusCode: number): string => {
  switch (statusCode) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 405:
      return 'METHOD_NOT_ALLOWED';
    case 409:
      return 'CONFLICT';
    case 422:
      return 'UNPROCESSABLE_ENTITY';
    default:
      return 'INTERNAL_SERVER_ERROR';
  }
};

const success = <T, Status extends number>(
  statusCode: Status,
  data: T,
  requestId: string
) => ({
  statusCode,
  body: { data, meta: { requestId } }
});

const failure = <Status extends number>(
  statusCode: Status,
  code: string,
  message: string,
  requestId: string,
  details?: unknown
) => ({
  statusCode,
  body: {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {})
    },
    meta: { requestId }
  }
});

export const apiResponse = {
  getErrorCode,
  success,
  failure,

  ok: <T>(data: T, requestId: string) => {
    return success(200, data, requestId);
  },

  created: <T>(data: T, requestId: string) => {
    return success(201, data, requestId);
  },

  badRequest: (
    requestId: string,
    message: 'Bad Request',
    details?: unknown
  ) => {
    return failure(400, 'BAD_REQUEST', message, requestId, details);
  },

  unauthorized: (
    requestId: string,
    message = 'Unauthorized',
    details?: unknown
  ) => {
    return failure(401, 'UNAUTHORIZED', message, requestId, details);
  },

  forbidden: (requestId: string, message: 'Forbidden', details?: unknown) => {
    return failure(403, 'FORBIDDEN', message, requestId, details);
  },

  notFound: (requestId: string, message: 'Not Found', details?: unknown) => {
    return failure(404, 'NOT_FOUND', message, requestId, details);
  },

  notAllowed: (
    requestId: string,
    message: 'Method is not allowed',
    details?: unknown
  ) => {
    return failure(405, 'METHOD_NOT_ALLOWED', message, requestId, details);
  },

  conflict: (requestId: string, message: string, details?: unknown) => {
    return failure(400, 'CONFLICT', message, requestId, details);
  },

  unprocessable: (
    requestId: string,
    message: 'Unprocessable Entity',
    details?: unknown
  ) => {
    return failure(422, 'UNPROCESSABLE_ENTITY', message, requestId, details);
  },

  internal: (
    requestId: string,
    message: 'Internal Server Error',
    details?: unknown
  ) => {
    return failure(500, 'INTERNAL_SERVER_ERROR', message, requestId, details);
  }
};

/**
 * Throw from any handler to produce a structured HTTP error response via the
 * global error handler.
 */
export function createApiError(
  statusCode: number,
  message: string,
  details?: unknown,
  code = getErrorCode(statusCode)
): ApiError {
  const error = new Error(message);
  error.name = 'ApiError';

  return Object.assign(error, {
    statusCode,
    code,
    ...(details !== undefined ? { details } : {})
  });
}

export function isApiError(error: unknown): error is ApiError {
  return (
    error instanceof Error &&
    error.name === 'ApiError' &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    'code' in error &&
    typeof error.code === 'string'
  );
}
