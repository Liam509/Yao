import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { InscriptionStep2PageRoutingModule } from './inscription-step-2-routing.module';

import { InscriptionStep2Page } from './inscription-step-2.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    InscriptionStep2PageRoutingModule
  ],
  declarations: [InscriptionStep2Page]
})
export class InscriptionStep2PageModule {}
