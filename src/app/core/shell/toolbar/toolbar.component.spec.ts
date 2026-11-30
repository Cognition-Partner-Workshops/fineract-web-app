/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { describe, it, expect, beforeEach } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of } from 'rxjs';

import { ToolbarComponent } from './toolbar.component';
import { AuthenticationService } from '../../authentication/authentication.service';
import { PopoverService } from '../../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../../configuration-wizard/configuration-wizard.service';
import { DocumentationLinksService } from 'app/shared/services/documentation-links.service';
import { SearchToolComponent } from '../../../shared/search-tool/search-tool.component';
import { LanguageSelectorComponent } from '../../../shared/language-selector/language-selector.component';
import { NotificationsTrayComponent } from '../../../shared/notifications-tray/notifications-tray.component';
import { ThemeToggleComponent } from '../../../shared/theme-toggle/theme-toggle.component';

const enUs = JSON.parse(readFileSync(join(__dirname, '../../../../assets/translations/en-US.json'), 'utf8'));

describe('ToolbarComponent', () => {
  let fixture: ComponentFixture<ToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ToolbarComponent,
        TranslateModule.forRoot()
      ],
      providers: [
        provideRouter([]),
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: [] as string[] }), logout: () => of() }
        },
        { provide: PopoverService, useValue: { open: () => {} } },
        { provide: ConfigurationWizardService, useValue: {} },
        { provide: DocumentationLinksService, useValue: { open: () => {} } },
        { provide: MatDialog, useValue: { open: () => {} } }
      ]
    })
      .overrideComponent(ToolbarComponent, {
        remove: {
          imports: [
            FaIconComponent,
            SearchToolComponent,
            LanguageSelectorComponent,
            NotificationsTrayComponent,
            ThemeToggleComponent
          ]
        },
        add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en-US', enUs);
    translateService.use('en-US');

    fixture = TestBed.createComponent(ToolbarComponent);
    fixture.componentInstance.sidenav = { opened: false, toggle: () => {} } as any;
    fixture.detectChanges();
  });

  it('renders the user avatar with a translated alt text', () => {
    const avatar: HTMLImageElement = fixture.nativeElement.querySelector(
      'img[src="assets/images/user_placeholder.png"]'
    );
    expect(avatar).not.toBeNull();
    expect(avatar.getAttribute('alt')).toBe('User profile');
  });
});
