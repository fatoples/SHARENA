const buckets = new Map();

function rateLimit({ windowMs = 15 * 60 * 1000, max = 50, message = 'Terlalu banyak percobaan. Silakan coba beberapa saat lagi.' } = {}) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const record = buckets.get(key);

    if (!record || now > record.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      return res.status(429).json({
        success: false,
        message
      });
    }

    record.count += 1;
    next();
  };
}

module.exports = {
  rateLimit
};
