import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAppMode } from '../../_shared/security.ts';
import {
  getAllV24CommercialFlags,
  resolveTimConnectRegistry,
} from '../../../src/lib/v24EcosystemEngine.ts';

export default function v24EcosystemConnectHandler(req: IncomingMessage, res: ServerResponse) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const mode = getAppMode();
  const services = resolveTimConnectRegistry(process.env);
  const connectedCount = services.filter((s) => s.connectionState === 'connected').length;

  res.end(
    JSON.stringify({
      ok: true,
      mode,
      apiVersion: 'v1',
      servicesCount: services.length,
      connectedCount,
      notConfiguredCount: services.length - connectedCount,
      services,
      commercialFlags: getAllV24CommercialFlags(),
      secretsExposed: false,
      timestamp: new Date().toISOString(),
    })
  );
}
