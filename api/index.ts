import app from '../server';

export default function handler(req: any, res: any) {
  const rawUrl = req.url || '';

  if (req.query && req.query.path) {
    const subPath = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path;
    const urlObj = new URL(rawUrl, 'http://localhost');
    urlObj.searchParams.delete('path');
    const extraSearch = urlObj.search;
    req.url = `/api/${subPath}${extraSearch}`;
  } else if (!rawUrl.startsWith('/api')) {
    req.url = `/api${rawUrl}`;
  }

  return app(req, res);
}

