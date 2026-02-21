import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { UserProduitTabPageRoutingModule } from './user-produit-tab-routing.module';

import { UserProduitTabPage } from './user-produit-tab.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UserProduitTabPageRoutingModule
  ],
  declarations: [UserProduitTabPage]
})
export class UserProduitTabPageModule {}
