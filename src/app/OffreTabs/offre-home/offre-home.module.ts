import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OffreHomePageRoutingModule } from './offre-home-routing.module';

import { OffreHomePage } from './offre-home.page';
import { FilterSearchComponent } from "src/app/components/filter-search/filter-search.component";
import { PublicationCardComponentComponent } from "src/app/components/publication-card-component/publication-card-component.component";
import { MenuButtonComponent } from "src/app/components/mennu_buttons/menu-button/menu-button.component";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OffreHomePageRoutingModule,
    FilterSearchComponent,
    ReactiveFormsModule,
    PublicationCardComponentComponent,
    MenuButtonComponent
],
  declarations: [OffreHomePage]
})
export class OffreHomePageModule {}
