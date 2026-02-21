import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule, PopoverController } from "@ionic/angular";
import { TypeCompte } from '../../Models/DivisionAdministratif/TypeCompte';
import { TypeCompteService } from 'src/app/Services/type-compte.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-type-compte-popover-component',
  templateUrl: './type-compte-popover-component.html',
  styleUrls: ['./type-compte-popover-component.scss'],
  imports: [IonicModule, FormsModule,CommonModule],
})
export class TypeComptePopoverComponent {

  typeCompte: string = 'PAS';
  typeComptes: TypeCompte[] = [];

  constructor(private popoverCtrl: PopoverController, private typeCompteService: TypeCompteService) { }

  ionViewWillEnter() {
    this.getTypeComptes();
  }

  async getTypeComptes() {

    this.typeComptes = await this.typeCompteService.getTypeComptes();

  }

  dismiss() {
    this.popoverCtrl.dismiss();
  }

  save() {
    this.popoverCtrl.dismiss({
      typeCompte: this.typeCompte
    });
  }

}
