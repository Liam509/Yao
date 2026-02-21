import { Component, Optional } from '@angular/core';
import { IonRouterOutlet, NavController, Platform } from '@ionic/angular';
import { InscriptionService } from './Services/inscription.service';
import { User } from './Models/User';
import { DeviceService } from './librarySer/devise-service.service';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { App } from '@capacitor/app';
import { TypeCompteService } from './Services/type-compte.service';
import { DatabaseService } from './Services/database-service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(
    private platform: Platform,
    private usr: InscriptionService,
    private navCtrl: NavController,
    private dvSr: DeviceService,
    private compteService: TypeCompteService,
    private databaseService: DatabaseService,
    @Optional() private routerOutlet?: IonRouterOutlet
  ) {
    this.setupBackButton();
  }

  ngOnInit() {
    this.initializeApp();
  }

  async initializeApp() {
    try {
      await this.platform.ready();
      await this.databaseService.initializeDatabase();
      await this.safeInitStatusBar();
      await this.handleNavigation();
    } catch (error) {
      await this.navCtrl.navigateForward(['/login']);
    }
  }

  setupBackButton() {
    try {
      this.platform.backButton.subscribeWithPriority(-1, () => {
        if (!this.routerOutlet?.canGoBack?.()) App.exitApp();
      });

      this.platform.backButton.subscribeWithPriority(5, () => {
        if (!this.routerOutlet?.canGoBack?.()) App.exitApp();
      });

      this.platform.backButton.subscribeWithPriority(10, (processNextHandler) => {
        if (!this.routerOutlet?.canGoBack?.()) {
          App.exitApp();
        } else {
          processNextHandler();
        }
      });
    } catch (error) { }
  }

  private async safeInitStatusBar() {
    try {
      await SplashScreen.hide();
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#000206' });
      await StatusBar.show();
    } catch (error) { }
  }

  async handleNavigation() {
    try {
      const user = await (await this.usr.GetUsers()).find(u => u.Statut === true);

      // Pas d'utilisateur valide
      if (!user || !user.Id || user.Statut !== true) {

        await this.navCtrl.navigateForward(['/login']);
        return;
      }

      // Vérifier le type de compte
      const typeCompte = await this.getTypeCompte(user?.TypeCompteId ?? 0);

      if (!typeCompte || !typeCompte.TypeCompteId) {
        await this.navCtrl.navigateForward(['/login']);
        return;
      }

      if (typeCompte?.Code === "PAS") {

        await this.navCtrl.navigateForward(['/user-produit-tab', user.Id]);
        return;
      }else{

        await this.navCtrl.navigateForward(['/offre', user.Id]);
        return;
      }


    } catch (error) {
     await this.navCtrl.navigateForward(['/login']);
    }
  }

  private async getTypeCompte(typeCompteId: number) {
    try {
      const types = await this.compteService.getTypeComptes();
      return types.find(t => t.TypeCompteId === typeCompteId);
    } catch (error) {
      return null;
    }
  }
}
