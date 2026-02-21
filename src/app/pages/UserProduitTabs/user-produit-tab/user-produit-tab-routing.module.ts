import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UserProduitTabPage } from './user-produit-tab.page';

const routes: Routes = [
  {
    path: '',
    component: UserProduitTabPage,
    children :[

        {
        path: '',
        redirectTo: 'produits',
        pathMatch: 'full'
      },
        {
        path: 'activity',
        loadChildren: () => import('../../../OffreTabs/activity/activity.module').then(m => m.ActivityPageModule)
      }
      ,
        {
        path: 'settings',
        loadChildren: () => import('../../../OffreTabs/settings/settings.module').then(m => m.SettingsPageModule)
      }
      ,
        {
        path: 'produits',
        loadChildren: () => import('../../../publications/page/produits/produits.module').then(m => m.ProduitsPageModule)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserProduitTabPageRoutingModule {}
