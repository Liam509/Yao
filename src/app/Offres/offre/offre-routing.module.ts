import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { OffrePage } from './offre.page';

const routes: Routes = [
  {
    path: '',
    component: OffrePage,
    children :[

      {
        path: '',
        redirectTo: 'offreHome',
        pathMatch: 'full'
      },
        {
        path: 'offre',
        redirectTo: 'offreHome',
        pathMatch: 'full'
      }
      ,{
        path: 'offreHome',
        loadChildren: () => import('../../OffreTabs/offre-home/offre-home.module').then(m => m.OffreHomePageModule)
      },
        {
        path: 'activity',
        loadChildren: () => import('../../OffreTabs/activity/activity.module').then(m => m.ActivityPageModule)
      }
      ,
        {
        path: 'settings',
        loadChildren: () => import('../../OffreTabs/settings/settings.module').then(m => m.SettingsPageModule)
      }
      ,
        {
        path: 'service',
        loadChildren: () => import('../../OffreTabs/service/service.module').then(m => m.ServicePageModule)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OffrePageRoutingModule {}
