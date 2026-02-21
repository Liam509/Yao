import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule  } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { InscriptionStep1PageRoutingModule } from './inscription-step-1-routing.module';

import { InscriptionStep1Page } from './inscription-step-1.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule ,
    IonicModule,
    InscriptionStep1PageRoutingModule
  ],
  declarations: [InscriptionStep1Page]
})
export class InscriptionStep1PageModule {}
