require('./src/config/env');
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SHARENA Backend Server running on http://0.0.0.0:${PORT}`);
  console.log(`🌿 Health check available at: http://localhost:${PORT}/api/health`);
});
