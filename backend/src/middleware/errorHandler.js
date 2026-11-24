function errorHandler(err, req, res, next) {
  console.error('API Error:', err);

  // PostgreSQL unique constraint error
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Data dengan nilai tersebut sudah terdaftar di sistem.',
      detail: err.detail
    });
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Data referensi tidak ditemukan atau terhubung dengan data lain.',
      detail: err.detail
    });
  }

  // Default server error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
}

module.exports = errorHandler;
