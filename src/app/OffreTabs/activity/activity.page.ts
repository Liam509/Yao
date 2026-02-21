import { Component, OnInit } from '@angular/core';
import { Publication } from '../../Models/Publication';
import { PublicationserviceService } from '../../Services/publicationservice.service';
import { LoadingController } from '@ionic/angular';
import { InscriptionService } from 'src/app/Services/inscription.service';

@Component({
  selector: 'app-activity',
  templateUrl: './activity.page.html',
  standalone: false,
  styleUrls: ['./activity.page.scss'],
})
export class ActivityPage implements OnInit {


  searchPublication($event: KeyboardEvent) {

  }

  publications: Publication[] = [];
  segmentValue: any;
  rechercheTexte: any;

  constructor(private pub: PublicationserviceService,
        private userService: InscriptionService,
    private loadingController:LoadingController
  ) {
  }

  ngOnInit() {
  }


 async ionViewWillEnter() {
    this.getLivraison();
  }

  async getLivraison() {
       const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();

   // this.publications=await this.pub.GetLivraisons();
    this.publications=await this.userService.GetLivraisons();
    await loading.dismiss();
  }

}
