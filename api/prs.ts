import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadDefaultPullRequests } from '../server/prLoader.js';

export default async function handler(_req: IncomingMessage, res: ServerResponse): Promise<void> {
  const payload = await loadDefaultPullRequests();
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  res.end(JSON.stringify(payload));
}
