/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach } from '@jest/globals';

import { LoginFormComponent } from './login-form.component';
import { AuthenticationService } from '../../core/authentication/authentication.service';

const enUsTranslations = JSON.parse(readFileSync(join(__dirname, '../../../assets/translations/en-US.json'), 'utf8'));

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoginFormComponent,
        TranslateModule.forRoot()
      ],
      providers: [
        provideNoopAnimations(),
        { provide: AuthenticationService, useValue: { login: () => of(true) } }]
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en-US', enUsTranslations);
    translateService.use('en-US');

    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function getPasswordErrorText(password: string): string {
    const passwordControl = component.loginForm.controls.password;
    passwordControl.setValue(password);
    passwordControl.markAsTouched();
    fixture.detectChanges();
    const passwordField: HTMLElement = fixture.nativeElement.querySelectorAll('mat-form-field')[1];
    const error = passwordField.querySelector('mat-error');
    return (error?.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  it('shows a required message without a wrong length for an empty password', () => {
    const errorText = getPasswordErrorText('');
    expect(errorText).toBe('Password is required');
    expect(errorText).not.toContain('12');
  });

  it('shows a min length message stating 8 characters for a short password', () => {
    const errorText = getPasswordErrorText('abc');
    expect(component.loginForm.controls.password.hasError('minlength')).toBe(true);
    expect(errorText).toContain('Password');
    expect(errorText).toContain('8');
    expect(errorText).not.toContain('12');
  });

  it('shows no password error for a valid password', () => {
    expect(getPasswordErrorText('abcdefgh')).toBe('');
  });
});
