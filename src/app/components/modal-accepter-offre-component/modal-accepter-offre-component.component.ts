import { Publication } from './../../Models/Publication';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertController, ModalController, NavController } from '@ionic/angular';
import { IonTitle, IonButtons, IonBackButton, IonInput, IonContent, IonButton, IonHeader, IonItem, IonToolbar, IonLabel, IonIcon, IonFooter, IonText } from "@ionic/angular/standalone";
import { IterationMapsComponent } from "../iteration-maps/iteration-maps.component";
import { NgIf,NgClass  } from '@angular/common';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { DeviceService } from 'src/app/librarySer/devise-service.service';
import { User } from '../../Models/User';
import  moment from 'moment';
import { Network } from '@capacitor/network';

@Component({
  selector: 'app-modal-accepter-offre-component',
  templateUrl: './modal-accepter-offre-component.component.html',
  standalone: true,
  imports: [IonText, IonFooter, IonIcon, IonLabel, IonToolbar, IonHeader, IonTitle, IonButtons, IonInput, DatePipe, CurrencyPipe, IonContent, IonButton, IonTitle, IonItem, FormsModule, IonBackButton, IterationMapsComponent, NgIf,NgClass],
  styleUrls: ['./modal-accepter-offre-component.component.scss'],
})
export class ModalAccepterOffreComponentComponent implements OnInit, AfterViewInit {

  name: string = "";
  @Input() publication: Publication | undefined;
  user: User | undefined;

  @ViewChild(IterationMapsComponent) mapComponent!: IterationMapsComponent;
showDetails: boolean = false;

  constructor(
    private modalCtrl: ModalController,
    private usr: InscriptionService,
    private dvSr: DeviceService,
    private alertController: AlertController,
    private navCtrl: NavController
  ) { }

  ngOnInit(): void {
    this.name = this.publication?.Description ?? '';
  }

  ngAfterViewInit(): void {
    setTimeout(async () => {
      await this.resizeMap();
    }, 100);
  }

  async resizeMap(): Promise<void> {
    await this.mapComponent?.resizeMap();
  }

  cancel(): Promise<boolean> {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm(): Promise<boolean> {
    return this.modalCtrl.dismiss(this.name, 'confirm');
  }

  async accepterOffre(id: number): Promise<void> {

    const user = await this.getUser();

    if (!user) {
      this.navCtrl.navigateForward(['/home']);
      return;
    }


    this.publication!.UserIdAcceperId = user.Id;
    this.publication!.Accepter = true;
    this.publication!.Saved = false;
    this.publication!.IsClientAccepted = null;
    this.publication!.DateAccepter = moment().toDate();
    const statut = await Network.getStatus();

    if (statut.connected) {
      try {
       const result= await this.saveLocal(this.publication!);
       // Here you would typically call an API to sync with the server
        await this.presentAlert("Offre acceptée et synchronisée en ligne!");
        await this.cancel();
      } catch (err) {

        await this.presentAlert("Acceptation échouée veuillez réessayer à nouveau!");
      }
    } else {

      const result = await this.saveLocal(this.publication!);

      if (result > 0) {
        await this.presentAlert("Vous avez accepté une offre pour " + this.publication!.AdresseArrivee);
        await this.cancel();

      } else {
        await this.presentAlert("Une erreur est survenue lors de l'acceptation. Veuillez réessayer plus tard.");
      }
    }
  }

  private async saveLocal(publication: Publication): Promise<number> {
    const result = await this.usr.insertPublication(publication);
    if (result === -1) {
      await this.presentAlert("Offre déja acceptée ! "+result);
      return -1;
    }
    
    return result;
  }

  rejeterOffre(id: number): void {
    this.presentAlert("Cette fonctionnalité est actuellement en cours de développement!");
  }

  async getUser(): Promise<User | undefined> {
    try {
      this.user = await this.usr.GetUser();
      return this.user;
    } catch (err) {
      this.presentAlert("Veuillez vous reconnecter!");
      return undefined;
    }
  }

  async presentAlert(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });
    await alert.present();
  }

  toggleDetails(): void {
  this.showDetails = !this.showDetails;
}

}
