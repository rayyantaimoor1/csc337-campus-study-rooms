import { isApiUp, requestLogger } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { log } = await requestLogger();
  const up = await isApiUp();
  const health = {
    status: up ? 'healthy' : 'unhealthy',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    dependencies: { api: up ? 'up' : 'down' },
  };
  log[up ? 'info' : 'error']({ dependencies: health.dependencies }, 'health check completed');
  return Response.json(health, { status: up ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
