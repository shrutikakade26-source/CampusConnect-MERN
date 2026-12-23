
export function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      message: 'Invalid JSON request body.'
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'This record already exists.'
    });
  }

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    message: 'Server error. Please try again.'
  });
}
