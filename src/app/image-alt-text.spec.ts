/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, it, expect } from '@jest/globals';

const appRoot = __dirname;
const translationsDir = join(appRoot, '..', 'assets', 'translations');

const readJson = (filePath: string): any => JSON.parse(readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));

/** Resolves a dotted ngx-translate key, mirroring the default parser (keys may contain spaces). */
const resolveKey = (translations: any, key: string): any => {
  if (key in translations) {
    return translations[key];
  }
  const keyParts = key.split('.');
  for (let index = 1; index < keyParts.length; index++) {
    const head = keyParts.slice(0, index).join('.');
    if (translations[head] && typeof translations[head] === 'object') {
      const value = resolveKey(translations[head], keyParts.slice(index).join('.'));
      if (value !== undefined) {
        return value;
      }
    }
  }
  return undefined;
};

const enUs = readJson(join(translationsDir, 'en-US.json'));
const localeFiles = readdirSync(translationsDir).filter((fileName) => fileName.endsWith('.json'));

const expectedImageAlts: { template: string; altText: string }[] = [
  { template: 'clients/clients-view/clients-view.component.html', altText: 'Client photo' },
  { template: 'savings/savings-account-view/savings-account-view.component.html', altText: 'Savings account image' },
  { template: 'shares/shares-account-view/shares-account-view.component.html', altText: 'Shares account image' },
  { template: 'groups/groups-view/groups-view.component.html', altText: 'Group image' },
  { template: 'centers/centers-view/centers-view.component.html', altText: 'Center image' },
  {
    template: 'deposits/fixed-deposits/fixed-deposit-account-view/fixed-deposit-account-view.component.html',
    altText: 'Fixed deposit account image'
  },
  {
    template:
      'deposits/recurring-deposits/recurring-deposits-account-view/recurring-deposits-account-view.component.html',
    altText: 'Recurring deposit account image'
  },
  { template: 'core/shell/toolbar/toolbar.component.html', altText: 'User profile' }
];

/** Returns the translation key bound to the alt attribute of every <img> in the template (null when missing). */
const getImageAltKeys = (template: string): (string | null)[] => {
  const html = readFileSync(join(appRoot, template), 'utf8');
  const imageTags = html.match(/<img\b[^>]*>/g) ?? [];
  return imageTags.map((imageTag) => {
    const altMatch =
      imageTag.match(/\[alt\]="\s*'([^']+)'\s*\|\s*translate\s*"/) ??
      imageTag.match(/\balt="\{\{\s*'([^']+)'\s*\|\s*translate\s*\}\}"/);
    return altMatch ? altMatch[1] : null;
  });
};

describe('image alt text', () => {
  describe.each(expectedImageAlts)('$template', ({ template, altText }) => {
    const altKeys = getImageAltKeys(template);

    it('has at least one <img>', () => {
      expect(altKeys.length).toBeGreaterThan(0);
    });

    it(`binds every <img> alt to a translation key that resolves to "${altText}" in en-US.json`, () => {
      const renderedAlts = altKeys.map((altKey) =>
        altKey === null ? '<no alt>' : (resolveKey(enUs, altKey) ?? altKey)
      );
      expect(renderedAlts).toEqual(altKeys.map(() => altText));
    });

    it.each(localeFiles)('has a non-empty translation for every alt key in %s', (localeFile) => {
      const locale = readJson(join(translationsDir, localeFile));
      const missingAltKeys = altKeys.filter((altKey) => {
        const resolvedAlt = altKey === null ? undefined : resolveKey(locale, altKey);
        return typeof resolvedAlt !== 'string' || resolvedAlt.trim() === '';
      });
      expect(missingAltKeys.map((altKey) => altKey ?? '<no alt>')).toEqual([]);
    });
  });
});
