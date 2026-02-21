import { Component, OnInit } from '@angular/core';
import { AlertController, LoadingController, PopoverController } from '@ionic/angular';
import { PopOverDateComponent } from 'src/app/components/pop-over-date/pop-over-date.component';
import { PopOverFilterByAllTypeComponent } from 'src/app/components/pop-over-filter-by-all-type/pop-over-filter-by-all-type.component';
import { Publication } from 'src/app/Models/Publication';
import { User } from 'src/app/Models/User';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { PublicationserviceService } from 'src/app/Services/publicationservice.service';

@Component({
  selector: 'app-service',
  templateUrl: './service.page.html',
  standalone: false,
  styleUrls: ['./service.page.scss'],
})
export class ServicePage implements OnInit {

  user: User | null = null;
  segmentValue: string = 'offre';
  secondSegmentValue: string | null = null;
  rechercheTexte: string = '';
  activeButton: number = 0;
  source: number = 1;
  selectedDate: string | null = null;
  publications: Publication[] = [];
  publicationsBackup: Publication[] = [];
  isLoading: boolean = false;

  constructor(
    private pub: PublicationserviceService,
    private inscriptionService: InscriptionService,
    private alertController: AlertController,
    private popoverController: PopoverController,
    private loadingController: LoadingController
  ) {
  }

  ngOnInit() {

  }

  // S'exécute CHAQUE FOIS que la page va être affichée
  async ionViewWillEnter() {
    await this.loadData();
  }

  // S'exécute après que la page soit complètement affichée
  ionViewDidEnter() {
  }



  // Méthode centralisée pour charger les données
  async loadData() {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();
    this.isLoading = true;

    try {

      await this.GetUserConnected();

      await this.inscriptionService.loadPublicationLocalData();

      await this.getPublicationAccepters();

    } catch (error) {
      await this.presentAlert("Veuillez vérifier votre connexion internet et réessayer!");
    } finally {
      this.isLoading = false;
      await loading.dismiss();
    }
  }

  async GetUserConnected() {
    try {
      this.user = await this.inscriptionService.GetUser();

      if (!this.user || !this.user.Id) {
        throw new Error('Utilisateur non connecté');
      }

      return this.user;
    } catch (error) {
      throw error;
    }
  }

  async getPublicationAccepters() {
    try {

      // Publications depuis le serveur
      const serverPublications = await this.pub.GetPublications();

      const acceptedFromServer = serverPublications.filter(
        d => d.Statut === true && d.UserIdAcceperId === this.user?.Id
      );

      const localPublications = await this.inscriptionService.loadPublicationLocalData();

      const acceptedLocal = localPublications.filter(
        d => d.Saved === false && d.UserIdAcceperId === this.user?.Id
      );

      this.publications = [...acceptedFromServer, ...acceptedLocal];
      this.publicationsBackup = [...this.publications];

    } catch (error) {
      throw error;
    }
  }

  async doRefresh(event?: any) {

    try {
      await this.loadData();

      if (event) {
        event.target.complete();
      }
    } catch (error) {

      if (event) {
        event.target.complete();
      }
    }
  }

  setActive(filter: { index: number, label: string, action: string }) {
    console.log('🔽 Filtre actif:', filter.label);
    this.activeButton = filter.index;

    if (filter.action === "filterByDate") {
      this.getCalendrierForSelect(this.activeButton);
    } else if (filter.action === "filter") {
      this.getFilterByAllForSelect(this.activeButton);
    }
  }

  searchPublication(event: any) {
    const texte = event.target?.value?.toLowerCase() || '';

    if (!texte.trim()) {
      this.publications = [...this.publicationsBackup];
      return;
    }

    this.publications = this.publicationsBackup.filter(p =>
      p.Description?.toLowerCase().includes(texte) ||
      p.AdresseDepart?.toLowerCase().includes(texte) ||
      p.AdresseArrivee?.toLowerCase().includes(texte) ||
      p.NomComplet?.toLowerCase().includes(texte)
    );

  }

  async presentAlert(message: string) {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });
    await alert.present();
  }

  async getCalendrierForSelect(event?: any) {
    const originalPublications = [...this.publications];

    const popover = await this.popoverController.create({
      component: PopOverDateComponent,
      event: event,
      componentProps: { publications: this.publications },
      translucent: true,
      backdropDismiss: true
    });

    await popover.present();

    const { data } = await popover.onWillDismiss();

    if (data && data.length > 0) {
      this.publications = data;
    } else {
      this.publications = originalPublications;
    }
  }

  async getFilterByAllForSelect(event?: any) {
    const originalPublications = [...this.publications];

    const popover = await this.popoverController.create({
      component: PopOverFilterByAllTypeComponent,
      componentProps: { publications: this.publications },
      event: event,
      translucent: true,
      backdropDismiss: true
    });

    await popover.present();

    const { data } = await popover.onWillDismiss();

    if (data && data.length > 0) {
      this.publications = data;
    } else {
      this.publications = originalPublications;
      await this.presentAlert("Aucune livraison pour ce filtre");
    }
  }

  get placeholder(): string {
    return this.segmentValue === 'demande'
      ? 'Où cherchez-vous une livraison?'
      : 'Où livrez-vous?';
  }
}
