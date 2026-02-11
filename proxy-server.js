// Simple Proxy Server for Desritory
// This server acts as a middleman between your site and blocked game URLs

const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all origins (allows your site to connect)
app.use(cors());

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Desritory Proxy Server is running! 🚀');
});

// Proxy endpoint - this is what your site will call
app.use('/proxy', createProxyMiddleware({
  target: '', // Will be set dynamically
  changeOrigin: true,
  router: (req) => {
    // Extract the target URL from the query parameter
    const targetUrl = req.query.url;
    if (!targetUrl) {
      return '';
    }
    
    // Parse the URL to get just the origin
    try {
      const url = new URL(targetUrl);
      return `${url.protocol}//${url.host}`;
    } catch (e) {
      return '';
    }
  },
  pathRewrite: (path, req) => {
    // Get the full URL and extract just the path
    const targetUrl = req.query.url;
    if (!targetUrl) return '/';
    
    try {
      const url = new URL(targetUrl);
      return url.pathname + url.search + url.hash;
    } catch (e) {
      return '/';
    }
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err);
    res.status(500).json({ error: 'Proxy error', message: err.message });
  },
  onProxyReq: (proxyReq, req, res) => {
    // Remove any headers that might cause issues
    proxyReq.removeHeader('referer');
    proxyReq.removeHeader('origin');
  },
  onProxyRes: (proxyRes, req, res) => {
    // Add CORS headers to the response
    proxyRes.headers['Access-Control-Allow-Origin'] = '*';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
    
    // Remove headers that might prevent framing
    delete proxyRes.headers['x-frame-options'];
    delete proxyRes.headers['content-security-policy'];
  }
}));

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on port ${PORT}`);
  console.log(`📡 Use it by calling: http://localhost:${PORT}/proxy?url=YOUR_URL_HERE`);
});
