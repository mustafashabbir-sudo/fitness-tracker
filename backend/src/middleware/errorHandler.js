export default function errorHandler(err, req, res, next) {
  console.error(err.stack);

  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'Duplicate entry',
      message: 'A record with this value already exists.',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Not found',
      message: 'The requested record was not found.',
    });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
}
