import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ModalController, AlertController, LoadingController } from '@ionic/angular';
import { IonIcon, IonText, IonCard, IonButton, IonCardContent } from "@ionic/angular/standalone";
import { Publication } from 'src/app/Models/Publication';
import { ModalAccepterOffreComponentComponent } from '../modal-accepter-offre-component/modal-accepter-offre-component.component';


@Component({
  selector: 'app-publication-card-component',
  templateUrl: './publication-card-component.component.html',
  styleUrls: ['./publication-card-component.component.scss'],
  imports: [IonCard, IonText, IonIcon, IonButton, IonCardContent, CommonModule,],
})
export class PublicationCardComponentComponent implements OnInit {

  @Input() publications: Publication[] = [];
  @Input() source: number | undefined;

  constructor(private modalCtrl: ModalController,
    private alertController: AlertController,
private loadingController: LoadingController
  ) { }

  ngOnInit() { }

  async OpenAccepterOffreModal(publicationId: any) {

    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();

    var result = this.publications.find(pub => pub.PublicationId === publicationId);

    if (result === null || result === undefined) {
      this.presentAlert("Publication introuvable");

    }

    await loading.dismiss();
    const modal = await this.modalCtrl.create({
      component: ModalAccepterOffreComponentComponent,
      componentProps: { publication: result }
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm') {
    }
  }

  async ReffuserLivraisonModal(publicationId: any) {

    var result = this.publications.find(pub => pub.PublicationId === publicationId);

    if (result === null || result === undefined) {
      this.presentAlert("Publication introuvable");

    }

    const modal = await this.modalCtrl.create({
      component: ModalAccepterOffreComponentComponent,
      componentProps: { publication: result }
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm') {
    }
  }



  async presentAlert(message: string) {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });

    await alert.present();
  }

}
