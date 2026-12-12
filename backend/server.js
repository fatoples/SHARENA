const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 SHARENA Backend Server running on http://localhost:${PORT}`);
  console.log(`🌿 Health check available at: http://localhost:${PORT}/api/health`);
});
