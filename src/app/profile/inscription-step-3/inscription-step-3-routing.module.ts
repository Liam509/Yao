import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InscriptionStep3Page } from './inscription-step-3.page';

const routes: Routes = [
  {
    path: '',
    component: InscriptionStep3Page
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InscriptionStep3PageRoutingModule {}
