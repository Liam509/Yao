import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InscriptionStep1Page } from './inscription-step-1.page';

const routes: Routes = [
  {
    path: '',
    component: InscriptionStep1Page
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InscriptionStep1PageRoutingModule {}
