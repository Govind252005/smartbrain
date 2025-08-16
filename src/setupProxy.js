const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api/clarifai',
    createProxyMiddleware({
      target: 'https://api.clarifai.com',
      changeOrigin: true,
      pathRewrite: {
        '^/api/clarifai': '', // remove /api/clarifai from the beginning of the path
      },
      onProxyReq: (proxyReq, req, res) => {
        console.log('Proxying request to:', proxyReq.path);
      },
      onError: (err, req, res) => {
        console.log('Proxy error:', err);
      }
    })
  );
};
