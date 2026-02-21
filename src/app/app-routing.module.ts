import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: '',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    path: 'inscription',
    loadChildren: () => import('./profile/inscription/inscription.module').then(m => m.InscriptionPageModule)
  },
  {
    path: 'inscription-step-1/:id',
    loadChildren: () => import('./profile/inscription-step-1/inscription-step-1.module').then(m => m.InscriptionStep1PageModule)
  },
  {
    path: 'produits/:id',
    loadChildren: () => import('./publications/page/produits/produits.module').then(m => m.ProduitsPageModule)
  },
  {
    path: 'inscription-step-2',
    loadChildren: () => import('./profile/inscription-step-2/inscription-step-2.module').then(m => m.InscriptionStep2PageModule)
  },
  {
    path: 'inscription-step-3',
    loadChildren: () => import('./profile/inscription-step-3/inscription-step-3.module').then(m => m.InscriptionStep3PageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./Home/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'login',
    loadChildren: () => import('./Login/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'offre/:id',
    loadChildren: () => import('./Offres/offre/offre.module').then(m => m.OffrePageModule)
  }
  ,
  {
    path: 'settings',
    loadChildren: () => import('./OffreTabs/settings/settings.module').then(m => m.SettingsPageModule)
  },
  {
    path: 'activity',
    loadChildren: () => import('./OffreTabs/activity/activity.module').then(m => m.ActivityPageModule)
  },
  {
    path: 'service',
    loadChildren: () => import('./OffreTabs/service/service.module').then(m => m.ServicePageModule)
  },
  {
    path: 'offre-home',
    loadChildren: () => import('./OffreTabs/offre-home/offre-home.module').then(m => m.OffreHomePageModule)
  },
  {
    path: 'produits/:id',
    loadChildren: () => import('./publications/page/produits/produits.module').then(m => m.ProduitsPageModule)
  },
  {
    path: 'user-produit-tab/:id',
    loadChildren: () => import('./pages/UserProduitTabs/user-produit-tab/user-produit-tab.module').then(m => m.UserProduitTabPageModule)
  },
  {
    path: 'terms-and-conditions',
    loadChildren: () => import('./terms/terms-and-conditions/terms-and-conditions.module').then( m => m.TermsAndConditionsPageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
