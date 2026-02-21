import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, NavController } from '@ionic/angular';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { User } from '../../Models/User';
import { TypeCompteService } from 'src/app/Services/type-compte.service';
import { TypePermis } from 'src/app/Models/TypePermis';

@Component({
  selector: 'app-inscription-step-1',
  templateUrl: './inscription-step-1.page.html',
  styleUrls: ['./inscription-step-1.page.scss'],
  standalone: false,
})
export class InscriptionStep1Page implements OnInit {

  userId: number = 0;
  user: User = new User();
  formGroup!: FormGroup;
  users: User[] = [];
  typePermis: TypePermis[] = [];

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private inscription: InscriptionService,
    private typeCompteService: TypeCompteService,
    private alertController: AlertController,
    private router: Router,
    private navCtrl: NavController
  ) { }

  ngOnInit() { }

  ionViewWillEnter() {

    const usr = new User();
    this.formGroup = this.fb.group(
      Object.keys(usr).reduce((acc, key) => {
        acc[key] = [usr[key as keyof User]];
        return acc;
      }, {} as { [key: string]: any[] })
    );

    this.route.paramMap.subscribe(data => {
      this.userId = Number(data.get("id"));
      if (this.userId > 0) {
        this.getUser();
      }
    });
  }

  async getUser() {

    this.users = await this.inscription.GetUsers();

    if (this.userId > 0) {
      try {
        this.user = await this.inscription.getUser(this.userId);
      } catch (e) {
        console.log(e);
      }
    }
    else {
      this.presentAlert("Inscription incomplète!");
    }
  }


  async GetTypeComptes() {
    await this.typeCompteService.getTypeTypePermis()
      .then(data => {
        this.typePermis = data;
      })
      .catch();
  }

  async onSubmits() {

    let message = null;

    if (this.formGroup.valid) {

      const userValue = this.formGroup.value;

      const nom = (userValue.Nom || '').trim();
      const prenom = (userValue.Prenom || '').trim();
      const typeCompteId = userValue.TypeCompteId;
      const email = (userValue.Email || '').trim();
      const telephone = (userValue.Telephone || '').trim();
      const adresse = (userValue.Adresse || '').trim();

      if (typeCompteId && nom && prenom && email && telephone && adresse) {

        message = "Inscription Réussie!";
        await this.presentAlert(message);

        const usr = await this.inscription.insertUser(userValue);

        if (usr > 0) {
          this.router.navigate(['/inscription-step-1', usr]);
        }
        else {
          message = "Une erreur s'est produite!";
          await this.presentAlert(message);
        }
      }
      else if (!typeCompteId) {
        message = "Veuillez sélectionner Type Compte!";
        await this.presentAlert(message);
      }
      else if (!nom) {
        message = "Veuillez saisir Votre Nom!";
        await this.presentAlert(message);
      }
      else if (!prenom) {
        message = "Veuillez saisir Votre Prenom!";
        await this.presentAlert(message);
      }
      else if (!email) {
        message = "Veuillez saisir Votre Email!";
        await this.presentAlert(message);
      }
      else if (!telephone) {
        message = "Veuillez saisir Numéro de Téléphone!";
        await this.presentAlert(message);
      }
      else {
        message = "Veuillez saisir votre Adresse!";
        await this.presentAlert(message);
      }
    }
    else {
      message = "Formulaire non valide!";
      await this.presentAlert(message);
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
