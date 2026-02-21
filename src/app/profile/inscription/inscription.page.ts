import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TypeCompte } from 'src/app/Models/DivisionAdministratif/TypeCompte';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { Commune } from '../../Models/DivisionAdministratif/Commune';
import { EspaceGeographiqueService } from '../../Services/espace-geographique.service';
import { TypeCompteService } from '../../Services/type-compte.service';
import { User } from 'src/app/Models/User';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, NavController } from '@ionic/angular';
import { Departement } from 'src/app/Models/DivisionAdministratif/Departement';
import { Arrondissement } from '../../Models/DivisionAdministratif/Arrondissement';
import { Localite } from '../../Models/DivisionAdministratif/Localite';
import { filter } from 'rxjs';
import * as bcrypt from 'bcryptjs';

@Component({
  selector: 'app-inscription',
  templateUrl: './inscription.page.html',
  styleUrls: ['./inscription.page.scss'],
  standalone: false,
})
export class InscriptionPage implements OnInit {

  comptes: TypeCompte[] = [];
  communes: Commune[] = [];
  localites: Localite[] = [];
  arrondissements: Arrondissement[] = [];
  departements: Departement[] = [];
  formGroup!: FormGroup;
  isCompteIndividuel: number = 0;
  codeTypeCompte: string = "";
  termesAccepted: boolean = false;
  showPassword: boolean = false;
  showPasswordConfirm: boolean = false;
  public inscriptions: any[] = [];

  constructor(
    private fb: FormBuilder,
    private inscription: InscriptionService,
    private geo: EspaceGeographiqueService,
    private compteService: TypeCompteService,
    private alertController: AlertController,
    private navCtrl: NavController,
    private route: ActivatedRoute

  ) { }

  ngOnInit() {
    const user = new User();

    this.formGroup = this.fb.group(
      Object.keys(user).reduce((acc, key) => {
        acc[key] = [user[key as keyof User]];
        return acc;
      }, {} as { [key: string]: any[] })
    );

    this.loadData();
  }

  ionViewWillEnter() {
    this.GetTypeComptes();
    this.GetDepartements();
    this.GetArrondissements();
    this.GetLocalites();
    this.GetCommunes();
    this.getNavigationParams();
  }

  goBack() {
    this.navCtrl.navigateBack('/login');
  }

  // Méthode pour gérer le changement de la checkbox
  clickEventHandler($event: CustomEvent) {
    this.termesAccepted = $event.detail.checked;
  }

  // Méthode pour afficher/masquer le mot de passe
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // Méthode pour afficher/masquer la confirmation du mot de passe
  togglePasswordConfirmVisibility() {
    this.showPasswordConfirm = !this.showPasswordConfirm;
  }

  GetTypeComptes() {
    this.compteService.getTypeComptes().then(
      data => {
        this.comptes = data.filter(d => d.Statut == true);
      }).catch();
  }

  async GetCommunes() {
    await this.geo.getCommunes().then(data => {
      this.communes = data
    }).catch();
  }

  async GetLocalites() {
    await this.geo.getLocalites().then(data => {
      this.localites = data
    }).catch();
  }

  async GetArrondissements() {
    await this.geo.getArrondissements().then(data => {
      this.arrondissements = data
    }).catch();
  }

  async GetDepartements() {
    await this.geo.getDepartements(null).then(data => {
      this.departements = data
    }).catch();
  }

  async GetCompteInfoId(typeCompteId: number) {
    if ((await this.compteService.getTypeComptes())
      .some(data => data.TypeCompteId == typeCompteId && data.Code == "ENT")) {
      this.isCompteIndividuel = 1;
      this.codeTypeCompte = "ENT";
    }
    else if ((await this.compteService.getTypeComptes())
      .some(data => data.TypeCompteId == typeCompteId && data.Code == "CHI")) {
    
      this.isCompteIndividuel = 2;
      this.codeTypeCompte = "CHI";

    } else {
      this.isCompteIndividuel = 0;
      this.codeTypeCompte = "PAS";
    }
    return this.isCompteIndividuel;
  }

  async GetCommuneInfoId(arrondissementId: number) {
    await this.geo.getCommunes().then(data => {
      this.communes = data.filter(f => f.ArrondissementId == arrondissementId)
    }).catch();
  }

  async GetArrondissementInfoId(departementId: number) {
    await this.geo.getArrondissements().then(data => {
      this.arrondissements = data.filter(f => f.DepartementId == departementId)
    }).catch();
  }

  async GetLocaliteInfoId(communeId: number) {
    await this.geo.getLocalites().then(data => {
      this.localites = data.filter(f => f.CommuneId == communeId)
    }).catch();
  }

  async loadData() {
    try {
      const data = await this.inscription.GetUsers();
      this.inscriptions = data;
    } catch (error) {
      var message = 'Erreur lors du chargement des données!';
      await this.presentAlert(message);
    }
  }

  async onSubmit() {
    let message: string | null = null;

    if (!this.formGroup.valid) {
      await this.presentAlert("Formulaire non valide !");
      return;
    }

    const userValue = this.formGroup.value;

    // Nettoyage des undefined
    Object.keys(userValue).forEach(key => {
      if (userValue[key] === undefined) userValue[key] = null;
    });

    const nom = (userValue.Nom || '').trim();
    const prenom = (userValue.Prenom || '').trim();
    const typeCompteId = userValue.TypeCompteId;
    const email = (userValue.Email || '').trim();
    const telephone = (userValue.Telephone || '').trim();
    let password = (userValue.Password || '').trim();
    let passwordConfirmed = (userValue.PasswordConfirmed || '').trim();

    const isEntreprise = await this.GetCompteInfoId(typeCompteId);

    // Validation
    if (!typeCompteId) {
      message = "Veuillez sélectionner le type de compte !";
    } else if (!nom) {
      message = "Veuillez saisir votre nom !";
    } else if (!prenom && isEntreprise !== 1) {
      message = "Veuillez saisir votre prénom !";
    } else if (!email) {
      message = "Veuillez saisir votre email !";
    } else if (!telephone) {
      message = "Veuillez saisir votre numéro de téléphone !";
    } else if (!password) {
      message = "Veuillez saisir votre Mot de Passe !";
    } else if (!passwordConfirmed) {
      message = "Veuillez confirmer le Mot de Passe !";
    } else if (password.length < 8) {
      message = "Le mot de passe doit avoir au moins 8 caractères !";
    }
    else if (passwordConfirmed !== password) {
      message = "Les mots de passe sont différents !";
    }

    if (message) {
      await this.presentAlert(message);
      return;
    }

    // Hachage du mot de passe
    password = await this.encryptPassword(password);
    userValue.Password = password;
    userValue.Statut = true;
    userValue.TypeCompte = this.codeTypeCompte;

    // Nettoyage du champ inutile
    delete userValue.PasswordConfirmed;

    // Détection type passage
    const isUserPassage = (await this.compteService.getTypeComptes())
      .some(data => data.TypeCompteId === typeCompteId && data.Code === "PAS");

    userValue.Connected = isUserPassage ? 1 : 0;

    // Insertion
    const userId = await this.inscription.insertUser(userValue);

    if (userId > 0) {
      const targetRoute = isUserPassage ? ['/user-produit-tab', userId] : ['/offre', userId];
      this.navCtrl.navigateForward(targetRoute);
    }
    else {
      await this.presentAlert("Inscription échouée, veuillez réessayer plus tard!");
      return;
    }
  }

  async encryptPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  }

  async verifyPassword(passwordHash: string, passwordVerify: string) {
    const passwordValid = await bcrypt.compare(passwordVerify, passwordHash);
    return passwordValid;
  }

  async presentAlert(message: string) {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });

    await alert.present();
  }


  getNavigationParams() {
    this.route.queryParams.subscribe(params => {
      if (params['termsAccepted'] === true) {
        this.termesAccepted = true;
      }
    });
  }

}
