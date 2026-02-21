import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { InscriptionStep3PageRoutingModule } from './inscription-step-3-routing.module';

import { InscriptionStep3Page } from './inscription-step-3.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    InscriptionStep3PageRoutingModule
  ],
  declarations: [InscriptionStep3Page]
})
export class InscriptionStep3PageModule {}
