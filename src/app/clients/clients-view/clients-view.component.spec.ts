/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { describe, it, expect, beforeEach } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of } from 'rxjs';

import { ClientsViewComponent } from './clients-view.component';
import { ClientsService } from '../clients.service';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { SettingsService } from '../../settings/settings.service';
import { EntityNameComponent } from '../../shared/entity-name/entity-name.component';
import { AccountNumberComponent } from '../../shared/account-number/account-number.component';
import { ExternalIdentifierComponent } from '../../shared/external-identifier/external-identifier.component';

const enUs = JSON.parse(readFileSync(join(__dirname, '../../../assets/translations/en-US.json'), 'utf8'));

describe('ClientsViewComponent', () => {
  let fixture: ComponentFixture<ClientsViewComponent>;

  const clientViewData = {
    id: 1,
    displayName: 'Jane Doe',
    officeName: 'Head Office',
    accountNo: '000000001',
    externalId: 'EXT-1',
    status: { code: 'clientStatusType.active', value: 'Active' },
    groups: [] as any[]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ClientsViewComponent,
        TranslateModule.forRoot()
      ],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { data: of({ clientViewData, clientTemplateData: {}, clientDatatables: [] }) }
        },
        { provide: ClientsService, useValue: { getClientProfileImage: () => of(null) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: [] as string[] }) } },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } },
        { provide: MatDialog, useValue: { open: () => {} } }
      ]
    })
      .overrideComponent(ClientsViewComponent, {
        remove: {
          imports: [
            FaIconComponent,
            EntityNameComponent,
            AccountNumberComponent,
            ExternalIdentifierComponent
          ]
        },
        add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
      })
      .compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en-US', enUs);
    translateService.use('en-US');

    fixture = TestBed.createComponent(ClientsViewComponent);
    fixture.detectChanges();
  });

  it('renders the client profile photo with a translated alt text', () => {
    const profileImage: HTMLImageElement = fixture.nativeElement.querySelector('img.profile-image');
    expect(profileImage).not.toBeNull();
    expect(profileImage.getAttribute('alt')).toBe('Client photo');
  });
});
