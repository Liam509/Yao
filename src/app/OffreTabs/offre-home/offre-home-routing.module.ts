import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OffreHomePage } from './offre-home.page';

const routes: Routes = [
  {
    path: '',
    component: OffreHomePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OffreHomePageRoutingModule {}
