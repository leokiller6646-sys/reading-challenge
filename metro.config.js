const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return async (req, res, next) => {
      const requestUrl = req.url ?? '';
      const path = requestUrl.split('?')[0];

      if (path === '/api/naver-books') {
        const params = new URL(requestUrl, 'http://localhost');
        const query = params.searchParams.get('q')?.trim() ?? '';
        const display = params.searchParams.get('display') ?? '30';

        if (query.length < 2) {
          res.setHeader('Content-Type', 'application/json');
          res.end('[]');
          return;
        }

        const clientId = process.env.EXPO_PUBLIC_NAVER_CLIENT_ID;
        const clientSecret = process.env.EXPO_PUBLIC_NAVER_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Naver API keys are not configured.' }));
          return;
        }

        try {
          const apiParams = new URLSearchParams({
            query,
            display,
            sort: 'sim',
          });
          const response = await fetch(
            `https://openapi.naver.com/v1/search/book.json?${apiParams.toString()}`,
            {
              headers: {
                'X-Naver-Client-Id': clientId,
                'X-Naver-Client-Secret': clientSecret,
              },
            },
          );
          const body = await response.text();
          res.statusCode = response.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(body);
        } catch {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Naver proxy request failed.' }));
        }
        return;
      }

      return middleware(req, res, next);
    };
  },
};

module.exports = config;
