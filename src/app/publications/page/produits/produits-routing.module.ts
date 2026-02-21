import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProduitsPage } from './produits.page';



const routes: Routes = [
  {
    path: '',
    component: ProduitsPage,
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
        path: 'service',
        loadChildren: () => import('../../../OffreTabs/service/service.module').then(m => m.ServicePageModule)
      }
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProduitsPageRoutingModule {}
