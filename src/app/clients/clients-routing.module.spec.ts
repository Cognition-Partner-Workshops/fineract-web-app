/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Route, Routes } from '@angular/router';

import { routes } from './clients-routing.module';
import { GeneralTabComponent } from './clients-view/general-tab/general-tab.component';
import { ClientSummaryResolver } from './common-resolvers/client-summary.resolver';

function findRoute(routeList: Routes, predicate: (route: Route) => boolean): Route | undefined {
  for (const route of routeList) {
    if (predicate(route)) {
      return route;
    }
    const childMatch = route.children ? findRoute(route.children, predicate) : undefined;
    if (childMatch) {
      return childMatch;
    }
  }
  return undefined;
}

describe('ClientsRoutingModule routes', () => {
  it('resolves clientSummary on the client general tab route', () => {
    const generalRoute = findRoute(
      routes,
      (route) => route.path === 'general' && route.component === GeneralTabComponent
    );

    expect(generalRoute).toBeDefined();
    expect(generalRoute.resolve?.clientSummary).toBe(ClientSummaryResolver);
  });
});
