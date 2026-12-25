#!/usr/bin/env node
/**
 * BIZBOX 360 V13.1 — Strict 5-Language Parity Check
 * Usage: npm run i18n:parity  (tsx scripts/i18n-parity.mjs)
 */
import { SUPPORTED_LOCALES, validateTranslationParity } from '../src/lib/i18nEngine.ts';
import { TRANSLATIONS } from '../src/lib/i18n.ts';
import { V122_TEXT } from '../src/lib/v122I18n.ts';
import { NAV_SHELL_COPY } from '../src/lib/navI18n.ts';
import {
  APPROVAL_STATUS_LABELS,
  BOOKING_STATUS_LABELS,
  CHANNEL_LABELS,
  ENV_MODE_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  RFQ_MODE_LABELS,
  RFQ_STATUS_LABELS,
  ROLE_GROUP_LABELS,
  ROLE_LABELS,
  VERIFICATION_STATUS_LABELS,
} from '../src/lib/statusLabels.ts';
import {
  CITY_HUB_LABELS,
  INDUSTRY_GROUP_LABELS,
  INDUSTRY_SECTOR_KO_LABELS,
  PRODUCT_CATEGORY_LABELS,
  ROAR_COFFEE_SLOT_I18N,
} from '../src/lib/demoDataI18n.ts';
import { INDUSTRY_SECTORS } from '../src/data/businessUniverseTaxonomies.ts';
import { PRODUCT_CATEGORIES_V4 } from '../src/data/catalogV4.ts';

let errors = [];

function checkNestedParity(name, dictByLocale) {
  const base = dictByLocale.vi;
  let keyCount = 0;

  function walk(refObj, pathPrefix) {
    for (const key of Object.keys(refObj)) {
      const refVal = refObj[key];
      const fullPath = pathPrefix ? `${pathPrefix}.${key}` : key;
      if (refVal !== null && typeof refVal === 'object' && !Array.isArray(refVal)) {
        walk(refVal, fullPath);
      } else {
        keyCount += 1;
        for (const loc of SUPPORTED_LOCALES) {
          let cursor = dictByLocale[loc];
          for (const seg of fullPath.split('.')) {
            cursor = cursor && typeof cursor === 'object' ? cursor[seg] : undefined;
          }
          if (cursor === undefined || cursor === null) {
            errors.push(`[${name}] missing ${loc}.${fullPath}`);
          } else if (typeof cursor === 'string' && cursor.trim().length === 0) {
            errors.push(`[${name}] empty ${loc}.${fullPath}`);
          }
        }
      }
    }
  }

  walk(base, '');
  console.log(`CHECK ${name}: ${keyCount} keys × ${SUPPORTED_LOCALES.length} locales`);
}

function checkLocaleMap(name, map) {
  const entries = Object.keys(map);
  for (const key of entries) {
    const rec = map[key];
    for (const loc of SUPPORTED_LOCALES) {
      const val = rec?.[loc];
      if (typeof val !== 'string' || val.trim().length === 0) {
        errors.push(`[${name}] missing/empty ${key}.${loc}`);
      }
    }
  }
  console.log(`CHECK ${name}: ${entries.length} codes × ${SUPPORTED_LOCALES.length} locales`);
}

const engineReport = validateTranslationParity();
console.log(
  `CHECK I18N_MESSAGES: ${engineReport.namespacesCount} namespaces, ${engineReport.keysPerLocale.vi} keys/locale, valid=${engineReport.valid}`
);
if (!engineReport.valid) {
  errors.push(`[I18N_MESSAGES] missing=${JSON.stringify(engineReport.missingKeys)} empty=${JSON.stringify(engineReport.emptyKeys)}`);
}

checkNestedParity('TRANSLATIONS', TRANSLATIONS);
checkNestedParity('V122_TEXT', V122_TEXT);
checkNestedParity('NAV_SHELL_COPY', NAV_SHELL_COPY);
checkNestedParity('ROAR_COFFEE_SLOT_I18N', ROAR_COFFEE_SLOT_I18N);

checkLocaleMap('ORDER_STATUS_LABELS', ORDER_STATUS_LABELS);
checkLocaleMap('APPROVAL_STATUS_LABELS', APPROVAL_STATUS_LABELS);
checkLocaleMap('RFQ_STATUS_LABELS', RFQ_STATUS_LABELS);
checkLocaleMap('RFQ_MODE_LABELS', RFQ_MODE_LABELS);
checkLocaleMap('CHANNEL_LABELS', CHANNEL_LABELS);
checkLocaleMap('VERIFICATION_STATUS_LABELS', VERIFICATION_STATUS_LABELS);
checkLocaleMap('ROLE_GROUP_LABELS', ROLE_GROUP_LABELS);
checkLocaleMap('ROLE_LABELS', ROLE_LABELS);
checkLocaleMap('BOOKING_STATUS_LABELS', BOOKING_STATUS_LABELS);
checkLocaleMap('PAYMENT_STATUS_LABELS', PAYMENT_STATUS_LABELS);
checkLocaleMap('ENV_MODE_LABELS', ENV_MODE_LABELS);
checkLocaleMap('PRODUCT_CATEGORY_LABELS', PRODUCT_CATEGORY_LABELS);
checkLocaleMap('INDUSTRY_GROUP_LABELS', INDUSTRY_GROUP_LABELS);
checkLocaleMap('CITY_HUB_LABELS', CITY_HUB_LABELS);

for (const sec of INDUSTRY_SECTORS) {
  const ko = INDUSTRY_SECTOR_KO_LABELS[sec.slug] || INDUSTRY_SECTOR_KO_LABELS[sec.id] || INDUSTRY_SECTOR_KO_LABELS[sec.code];
  if (!ko || ko.trim().length === 0) {
    errors.push(`[INDUSTRY_SECTOR_KO_LABELS] missing Korean label for ${sec.slug} (${sec.code})`);
  }
}
console.log(`CHECK INDUSTRY_SECTOR_KO_LABELS: ${INDUSTRY_SECTORS.length} sectors covered`);

for (const cat of PRODUCT_CATEGORIES_V4) {
  const rec = PRODUCT_CATEGORY_LABELS[cat.slug];
  if (!rec) {
    errors.push(`[PRODUCT_CATEGORY_LABELS] missing category ${cat.slug}`);
  }
}
console.log(`CHECK PRODUCT_CATEGORIES_V4 coverage: ${PRODUCT_CATEGORIES_V4.length} categories covered`);

if (errors.length > 0) {
  console.error(`\nFAIL: ${errors.length} parity error(s):`);
  for (const e of errors.slice(0, 50)) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('\nPASS: 100% parity achieved across all 5 languages (vi/en/zh/ja/ko) and all registries.');
