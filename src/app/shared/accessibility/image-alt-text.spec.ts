/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { describe, it, expect } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of } from 'rxjs';

const srcRoot = join(__dirname, '..', '..', '..');

const enUsTranslations = JSON.parse(
  readFileSync(join(srcRoot, 'assets', 'translations', 'en-US.json'), 'utf8').replace(/^\uFEFF/, '')
);

const templatePaths = [
  'app/clients/clients-view/clients-view.component.html',
  'app/core/shell/toolbar/toolbar.component.html',
  'app/savings/savings-account-view/savings-account-view.component.html',
  'app/shares/shares-account-view/shares-account-view.component.html',
  'app/groups/groups-view/groups-view.component.html',
  'app/centers/centers-view/centers-view.component.html',
  'app/deposits/fixed-deposits/fixed-deposit-account-view/fixed-deposit-account-view.component.html',
  'app/deposits/recurring-deposits/recurring-deposits-account-view/recurring-deposits-account-view.component.html'
];

function readImgTags(templatePath: string): string[] {
  const template = readFileSync(join(srcRoot, templatePath), 'utf8');
  return template.match(/<img\b[^>]*>/g) ?? [];
}

@Component({
  selector: 'mifosx-image-alt-host',
  template: '',
  imports: [
    TranslateModule,
    MatTooltip
  ]
})
class ImageAltHostComponent {
  clientImage: string | null = null;
  clientViewData: any = { displayName: '' };
}

describe('Image alt text (issue #17)', () => {
  describe('templates declare an alt on every <img>', () => {
    it.each(templatePaths)('%s', (templatePath) => {
      const imgTags = readImgTags(templatePath);
      expect(imgTags.length).toBeGreaterThan(0);
      const imgTagsWithoutAlt = imgTags.filter((imgTag) => !/\s(\[alt\]|alt)\s*=/.test(imgTag));
      expect(imgTagsWithoutAlt).toEqual([]);
    });
  });

  describe('rendered alt is a non-empty translated string (en-US)', () => {
    async function renderAlts(templatePath: string, hostState: Partial<ImageAltHostComponent> = {}): Promise<string[]> {
      TestBed.configureTestingModule({
        imports: [
          ImageAltHostComponent,
          TranslateModule.forRoot({
            loader: { provide: TranslateLoader, useValue: { getTranslation: () => of(enUsTranslations) } }
          })
        ]
      });
      TestBed.overrideTemplate(ImageAltHostComponent, readImgTags(templatePath).join('\n'));
      await TestBed.compileComponents();
      TestBed.inject(TranslateService).use('en-US');
      const fixture = TestBed.createComponent(ImageAltHostComponent);
      Object.assign(fixture.componentInstance, hostState);
      fixture.detectChanges();
      const images: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
      expect(images.length).toBeGreaterThan(0);
      return images.map((image) => image.getAttribute('alt') ?? '');
    }

    function expectTranslatedAlts(alts: string[]) {
      for (const alt of alts) {
        expect(alt.trim()).not.toBe('');
        expect(alt).not.toMatch(/^labels\./);
      }
    }

    it('toolbar avatar alt resolves to "User profile"', async () => {
      expect(await renderAlts('app/core/shell/toolbar/toolbar.component.html')).toEqual(['User profile']);
    });

    it('client view photo alt uses the client display name', async () => {
      const alts = await renderAlts('app/clients/clients-view/clients-view.component.html', {
        clientViewData: { displayName: 'Jane Doe' }
      });
      expect(alts).toEqual(['Jane Doe']);
    });

    it('client view photo alt falls back to "Client photo" without a display name', async () => {
      const alts = await renderAlts('app/clients/clients-view/clients-view.component.html', {
        clientViewData: { displayName: '' }
      });
      expect(alts).toEqual(['Client photo']);
    });

    it.each(templatePaths)('%s', async (templatePath) => {
      expectTranslatedAlts(await renderAlts(templatePath));
    });
  });
});
