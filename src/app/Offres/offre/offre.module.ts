import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OffrePageRoutingModule } from './offre-routing.module';

import { OffrePage } from './offre.page';
import { FilterSearchComponent } from 'src/app/components/filter-search/filter-search.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OffrePageRoutingModule,
    FilterSearchComponent 
  ],
  declarations: [OffrePage]
})
export class OffrePageModule {}
