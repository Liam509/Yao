import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InscriptionStep2Page } from './inscription-step-2.page';

const routes: Routes = [
  {
    path: '',
    component: InscriptionStep2Page
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InscriptionStep2PageRoutingModule {}
