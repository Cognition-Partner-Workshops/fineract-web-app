/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { describe, it, expect, beforeEach } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Observable, of } from 'rxjs';

import { LoginFormComponent } from './login-form.component';
import { AuthenticationService } from '../../core/authentication/authentication.service';

const enUsTranslations = JSON.parse(
  readFileSync(join(__dirname, '../../../assets/translations/en-US.json'), 'utf8').replace(/^\uFEFF/, '')
);

class EnUsTranslateLoader implements TranslateLoader {
  getTranslation(): Observable<any> {
    return of(enUsTranslations);
  }
}

describe('LoginFormComponent password validation messages', () => {
  let fixture: ComponentFixture<LoginFormComponent>;
  let component: LoginFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoginFormComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: EnUsTranslateLoader } })
      ],
      providers: [
        provideNoopAnimations(),
        { provide: AuthenticationService, useValue: { login: () => of(true) } }]
    }).compileComponents();

    TestBed.inject(TranslateService).use('en-US');
    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function setPassword(value: string): void {
    const password = component.loginForm.controls.password;
    password.setValue(value);
    password.markAsTouched();
    fixture.detectChanges();
  }

  function passwordErrorText(): string | null {
    const fields = fixture.nativeElement.querySelectorAll('mat-form-field');
    const error = fields[1].querySelector('mat-error');
    return error ? error.textContent.replace(/\s+/g, ' ').trim() : null;
  }

  it('shows a required message without a length when the password is empty', () => {
    setPassword('');

    const text = passwordErrorText();
    expect(text).toContain('Password');
    expect(text).toContain('is required');
    expect(text).not.toMatch(/\d/);
  });

  it('shows a minimum length error of 8 characters for a short password', () => {
    setPassword('abc');

    const text = passwordErrorText();
    expect(text).not.toBeNull();
    expect(text).toContain('must be at least 8 characters');
    expect(text).not.toContain('12');
    expect(text).not.toContain('is required');
  });

  it('shows no password error once the password meets the minimum length', () => {
    setPassword('abcdefghi');

    expect(passwordErrorText()).toBeNull();
    expect(component.loginForm.controls.password.valid).toBe(true);
  });
});
