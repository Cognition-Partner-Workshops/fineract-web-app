/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { TestBed } from '@angular/core/testing';
import { ROUTES, Route, Routes } from '@angular/router';

import { ClientsRoutingModule } from './clients-routing.module';
import { ClientSummaryResolver } from './common-resolvers/client-summary.resolver';

function findRoute(routes: Routes, path: string): Route | undefined {
  for (const route of routes) {
    if (route.path === path) {
      return route;
    }
    const child = route.children ? findRoute(route.children, path) : undefined;
    if (child) {
      return child;
    }
  }
  return undefined;
}

describe('ClientsRoutingModule', () => {
  let clientViewRoute: Route;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ClientsRoutingModule] });
    const routes = (TestBed.inject(ROUTES) as unknown as Routes[]).flat();
    clientViewRoute = findRoute(findRoute(routes, 'clients').children, ':clientId');
  });

  it('resolves clientSummary for the client General tab', () => {
    const generalRoute = clientViewRoute.children.find((route) => route.path === 'general');

    expect(generalRoute).toBeDefined();
    expect(generalRoute.resolve?.clientSummary).toBe(ClientSummaryResolver);
  });
});
