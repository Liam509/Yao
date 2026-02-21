import { Component, OnInit, ViewChild } from '@angular/core';
import { ActionSheetController, AlertController, NavController, PopoverController } from '@ionic/angular';
import { TypeComptePopoverComponent } from 'src/app/components/type-compte-popover-component/type-compte-popover-component';
import { User } from 'src/app/Models/User';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { TypeCompteService } from 'src/app/Services/type-compte.service';
import { Geolocation } from '@capacitor/geolocation';
import { IterationMapsComponent } from 'src/app/components/iteration-maps/iteration-maps.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  standalone: false,
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
  @ViewChild('mapComponent') mapComponent?: IterationMapsComponent;

  user: User | undefined;
  latitude: number = 18.5944;
  longitude: number = -72.3074;
  isModalOpen = false;

  constructor(
    private userService: InscriptionService,
    private typeCompteService: TypeCompteService,
    private alertController: AlertController,
    private navCtrl: NavController,
    private popoverController: PopoverController,
    private actionSheetController: ActionSheetController,
  ) { }

  ngOnInit() {
  }

  async ionViewWillEnter() {
    this.getUser();
  }

  async setOpenMapModal(isOpen: boolean) {
    if (isOpen) {
      await this.getGeoLocalisation();
    }
    this.isModalOpen = isOpen;
  }

  onModalOpened() {
    setTimeout(() => {
      this.mapComponent?.resizeMap();
    }, 300);
  }

  async getUser(): Promise<User | undefined> {
    try {
      this.user = (await this.userService.GetUsers()).find(u => u.Statut === true);
      return this.user;
    } catch (err) {
      return undefined;
    }
  }

  onNavigate() {
    // Navigation
  }

  async setTypeCompte(event?: Event) {
    const popover = await this.popoverController.create({
      component: TypeComptePopoverComponent,
      translucent: true,
      alignment: 'center',
      showBackdrop: true,
      side: 'top'
    });

    await popover.present();
    const { data } = await popover.onWillDismiss();

    if (data && data.typeCompte) {
      if (data.typeCompte !== this.user?.TypeCompte) {
        this.handleTypeSelection(data.typeCompte);
      }
    }
  }

  async handleTypeSelection(type: string) {
    if (!this.user) {
      this.navCtrl.navigateForward(['/login']);
      return;
    }

    const typeComptes = await this.typeCompteService.getTypeComptes();
    const typeCompte = typeComptes.find(tc => tc.Code === type);

    if (typeCompte) {
      this.user.TypeCompte = type;
      this.user.TypeCompteId = typeCompte.TypeCompteId;
      await this.userService.updateUser(this.user);

      if (typeCompte.Code === "PAS") {
        this.navCtrl.navigateForward(['/user-produit-tab', this.user.Id]);
      } else {
        this.navCtrl.navigateForward(['/offre', this.user.Id]);
      }
    } else {
      this.presentAlert("Type de compte invalide.");
    }
  }

  async setTelephone() {
    const alert = await this.alertController.create({
      header: 'Modifier téléphone',
      inputs: [
        {
          name: 'Telephone',
          type: 'tel',
          placeholder: 'Numéro de téléphone',
          attributes: {
            value: this.user?.Telephone || '',
          },
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Modifier',
          handler: (data) => {
            if (!this.user) {
              this.navCtrl.navigateForward(['/login']);
              return true;
            }

            if (!data.Telephone || data.Telephone.trim() === "") {
              this.presentAlert("Numéro de téléphone invalide!");
              return false;
            }

            this.user.Telephone = data.Telephone;
            this.userService.updateUser(this.user);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async setEmail() {
    const alert = await this.alertController.create({
      header: 'Modifier Email',
      inputs: [
        {
          name: 'Email',
          type: 'email',
          placeholder: 'Adresse email',
          attributes: {
            value: this.user?.Email || '',
          },
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Modifier',
          handler: (data) => {
            if (!this.user) {
              this.navCtrl.navigateForward(['/login']);
              return true;
            }

            if (!data.Email || data.Email.trim() === "") {
              this.presentAlert("Veuillez ajouter la nouvelle adresse Email!");
              return false;
            }

            this.user.Email = data.Email;
            this.userService.updateUser(this.user);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async setLocalisation() {
    const alert = await this.alertController.create({
      header: 'Modifier Adresse',
      inputs: [
        {
          name: 'Adresse',
          type: 'textarea',
          placeholder: 'Adresse',
          attributes: {
            value: this.user?.Adresse || '',
          },
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Modifier',
          handler: (data) => {
            this.updateLocalisation(data.Adresse);
          }
        }
      ]
    });

    await alert.present();
  }

  private async updateLocalisation(adresse: string) {
    if (!this.user) {
      this.navCtrl.navigateForward(['/login']);
      return;
    }

    if (!adresse || adresse.trim() === "") {
      this.presentAlert("Veuillez ajouter la nouvelle adresse !");
      return;
    }

    this.user.Adresse = adresse;

    try {
      const permission = await Geolocation.checkPermissions();

      if (permission.location !== 'granted') {
        const requestPermission = await Geolocation.requestPermissions();

        if (requestPermission.location !== 'granted') {
          this.presentAlert('Permission de localisation refusée. L\'adresse sera sauvegardée sans coordonnées GPS.');
          await this.userService.updateUser(this.user);
          return;
        }
      }

      const position = await Geolocation.getCurrentPosition();
      this.user.Latitude = "" + position.coords.latitude;
      this.user.Longitude = "" + position.coords.longitude;

    } catch (err) {
      console.error('Erreur géolocalisation:', err);
      this.presentAlert('Impossible d\'obtenir la localisation. L\'adresse sera sauvegardée sans coordonnées GPS.');
    }

    await this.userService.updateUser(this.user);
  }

  async getGeoLocalisation() {
    try {
      const permission = await Geolocation.checkPermissions();

      if (permission.location !== 'granted') {
        const requestPermission = await Geolocation.requestPermissions();

        if (requestPermission.location !== 'granted') {
          this.presentAlert('Permission de localisation refusée.');
          return;
        }
      }

      const step = 0.09;
      const position = await Geolocation.getCurrentPosition();
      this.latitude = Math.round(position.coords.latitude / step) * step;
      this.longitude = Math.round(position.coords.longitude / step) * step;

    } catch (err) {
      console.error('Erreur géolocalisation:', err);
      this.presentAlert('Impossible d\'obtenir la localisation.');
    }
  }

  async setBio() {
    const alert = await this.alertController.create({
      header: 'Modifier Bio',
      inputs: [
        {
          name: 'Bio',
          type: 'textarea',
          placeholder: 'Ajouter une bio...',
          attributes: {
            value: this.user?.Bio || '',
          },
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Modifier',
          handler: (data) => {
            this.updateBio(data.Bio);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  private async updateBio(bio: string) {
    if (!this.user) {
      this.navCtrl.navigateForward(['/login']);
      return;
    }

    if (!bio || bio.trim() === "") {
      this.presentAlert("Veuillez ajouter la nouvelle Bio !");
      return;
    }

    this.user.Bio = bio;
    await this.userService.updateUser(this.user);
  }

  async onLogout() {
    if (!this.user) {
      this.navCtrl.navigateForward(['/login']);
      return;
    }

    const confirmation = await this.presentAlert2(
      'Déconnexion',
      `Voulez-vous vraiment vous déconnecter ${this.user.Nom} ${this.user.Prenom} ?`
    );

    if (confirmation) {
      this.user.Statut = false;
      await this.userService.updateUser(this.user);
      this.navCtrl.navigateForward(['/login']);
    }
  }

  async onDeleteAccount() {
    if (!this.user) {
      this.navCtrl.navigateForward(['/login']);
      return;
    }

    const confirmation = await this.presentAlert2(
      "Suppression",
      `Voulez-vous vraiment supprimer votre compte ${this.user.Nom} ${this.user.Prenom} ?`
    );

    if (confirmation) {
      this.user.Statut = false;
      const result = await this.userService.deleteUser(this.user.Id ?? 0);

      if (result > 0) {
        this.navCtrl.navigateForward(['/login']);
      } else {
        this.presentAlert("Erreur lors de la suppression du compte. Veuillez réessayer plus tard.");
      }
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

  async presentAlert2(header: string, message: string): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header: header,
        message: message,
        buttons: [
          {
            text: 'Non',
            role: 'cancel',
            handler: () => {
              resolve(false);
            }
          },
          {
            text: 'Oui',
            handler: () => {
              resolve(true);
            }
          }
        ]
      });

      await alert.present();
    });
  }

  GetPositionSelected(position: any) {

    this.latitude = position.lat;
    this.longitude = position.lng;

    // Mettre à jour l'utilisateur avec la nouvelle zone
    if (this.user) {
      this.user.ZoneDeTravail = position.address || `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`;
      this.user.Latitude = position.lat.toString();
      this.user.Longitude = position.lng.toString();
    }

    // Sauvegarder dans votre backend
    this.saveUserLocation(position);

    // Fermer le modal
    this.setOpenMapModal(false);

    // Afficher une confirmation
    const addressText = position.address || 'Coordonnées GPS';
    this.presentAlert(`Position enregistrée: ${addressText}`);
  }

  async saveUserLocation(position: any) {
    if (!this.user) {
      return;
    }

    try {
      // Mettre à jour l'utilisateur avec les nouvelles coordonnées
      this.user.Latitude = position.lat.toString();
      this.user.Longitude = position.lng.toString();
      this.user.ZoneDeTravail = position.address;

      await this.userService.updateUser(this.user);
    } catch (error) {
      this.presentAlert('Erreur lors de la sauvegarde de la position');
    }
  }
}
