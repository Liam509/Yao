import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController } from '@ionic/angular';
import { FilterSearchComponent } from 'src/app/components/filter-search/filter-search.component';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { ActivatedRoute } from '@angular/router';
import { User } from 'src/app/Models/User';
import { TypeCompteService } from '../../Services/type-compte.service';

@Component({
  selector: 'app-offre',
  standalone: false,
  templateUrl: './offre.page.html',
  styleUrls: ['./offre.page.scss']
})
export class OffrePage {

  rechercheTexte = '';
  segmentValue = 'offre';
  id!: number;
  typeCompte!: string;
  user: User | null = null;

  constructor(private route: ActivatedRoute,
    private navCtrl: NavController,
    private userService: InscriptionService,
    private compteService: TypeCompteService) { }

  ngOnInit() {
  }

  ionViewWillEnter(){
    this.GettypeCompte();

  }
  goBack() {
    this.navCtrl.back();
  }

  navigateTo(page: string) {
    this.navCtrl.navigateForward([`/${page}`]);
  }

  async GettypeCompte() {
    this.id = await parseFloat(this.route.snapshot.paramMap.get('id')!);

    this.user = await this.userService.getUser(this.id);

    if (this.user) {

      const types = await this.compteService.getTypeComptes();

      const compte = types.find(t => t.TypeCompteId === this.user!.TypeCompteId && t.Code === "PAS"
      );

      if (compte) {
        this.typeCompte = "PAS";
      }
    }
  }

}
