import type { IncomingMessage, ServerResponse } from 'http';
import { applySecurityHeaders } from '../../_shared/security.js';
import {
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  validateTranslationParity,
} from '../../../src/lib/i18nEngine.js';
import { BIZBOX_VERSION_CORE } from '../../../src/lib/releaseInfo.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  applySecurityHeaders(res);
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use GET.' }));
    return;
  }

  const report = validateTranslationParity();
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: BIZBOX_VERSION_CORE,
      defaultLocale: 'vi',
      supportedLocales: SUPPORTED_LOCALES.map((code) => ({
        code,
        bcp47: LOCALE_METADATA[code].bcp47,
        nativeLabel: LOCALE_METADATA[code].nativeLabel,
        defaultCountry: LOCALE_METADATA[code].defaultCountry,
        defaultTimeZone: LOCALE_METADATA[code].defaultTimeZone,
      })),
      parity: report,
    })
  );
}
