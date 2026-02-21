import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ServicePageRoutingModule } from './service-routing.module';

import { ServicePage } from './service.page';
import { FilterSearchComponent } from "src/app/components/filter-search/filter-search.component";
import { MenuButtonComponent } from "src/app/components/mennu_buttons/menu-button/menu-button.component";
import { PublicationCardComponentComponent } from "src/app/components/publication-card-component/publication-card-component.component";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ServicePageRoutingModule,
    FilterSearchComponent,
    MenuButtonComponent,
    PublicationCardComponentComponent
],
  declarations: [ServicePage]
})
export class ServicePageModule {}
