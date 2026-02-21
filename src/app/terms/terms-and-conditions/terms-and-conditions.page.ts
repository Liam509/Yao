import { Component, OnInit } from '@angular/core';
import { IonicModule } from "@ionic/angular";
import { FormsModule } from '@angular/forms';
import { NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-terms-and-conditions',
  templateUrl: './terms-and-conditions.page.html',
  styleUrls: ['./terms-and-conditions.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, CommonModule]
})
export class TermsAndConditionsPage implements OnInit {

  consent1: boolean = false;
  consent2: boolean = false;
  consent3: boolean = false;
  consent4: boolean = false;
  currentDate: string = '';

  returnUrl: string = '/inscription';

  constructor(
    private navCtrl: NavController,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.getCurrentDate();
  }


  getCurrentDate() {
    const today = new Date();

    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    };
    this.currentDate = today.toLocaleDateString('fr-FR', options);
  }

  allConsentsChecked(): boolean {
    return this.consent1 && this.consent2 && this.consent3 && this.consent4;
  }

  acceptTerms() {
    if (this.allConsentsChecked()) {
      this.navCtrl.navigateBack(this.returnUrl, {
        queryParams: {
          termsAccepted: true
        }
      });
    }
  }

}
