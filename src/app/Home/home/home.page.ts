import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { InscriptionService } from 'src/app/Services/inscription.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone:false,
})
export class HomePage {

  userExist: boolean = false;

  constructor(private usr: InscriptionService, private navCtrl: NavController
) { }



}
