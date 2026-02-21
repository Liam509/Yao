import { Component, Input, OnInit } from '@angular/core';
import { PopoverController, AlertController } from '@ionic/angular';
import { IonContent, IonButton, IonDatetime } from "@ionic/angular/standalone";
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pop-over-date',
  templateUrl: './pop-over-date.component.html',
  styleUrls: ['./pop-over-date.component.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonButton,
    IonDatetime
  ]
})
export class PopOverDateComponent implements OnInit {
  datePoster: string | null = null;
  @Input() publications: any[] = [];

  constructor(private popoverCtrl: PopoverController,private alertCtrl :AlertController) {}

  ngOnInit() {}

  confirm($event: any) {

    let result = [...this.publications];

    result.sort((a)=>{
         const diff = a.AdresseDepart.localeCompare($event.detail.value);
    if (diff !== 0) return diff;
    });

    this.popoverCtrl.dismiss(result);
  }

  close() {
    this.popoverCtrl.dismiss();
  }

async presentAlert(message: string) {
    const alert = await this.alertCtrl.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });

    await alert.present();
  }

}
