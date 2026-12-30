export function sendSuccess(res, { statusCode = 200, message = 'Operation completed', data = {} } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(
  res,
  { statusCode = 500, message = 'Internal server error', code = 'INTERNAL_ERROR', details = [] } = {}
) {
  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
      details,
    },
  });
}
