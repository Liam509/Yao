import { Component, OnInit } from '@angular/core';
import { PublicationserviceService } from 'src/app/Services/publicationservice.service';
import { Publication } from '../../Models/Publication';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import moment from 'moment';
import { PopOverDateComponent } from 'src/app/components/pop-over-date/pop-over-date.component';
import { PopOverFilterByAllTypeComponent } from '../../components/pop-over-filter-by-all-type/pop-over-filter-by-all-type.component';
import { InscriptionService } from 'src/app/Services/inscription.service';
import { ActivatedRoute } from '@angular/router';
import { User } from 'src/app/Models/User';
import { TypeCompteService } from 'src/app/Services/type-compte.service';

@Component({
  selector: 'app-offre-home',
  standalone: false,
  templateUrl: './offre-home.page.html',
  styleUrls: ['./offre-home.page.scss'],
})
export class OffreHomePage implements OnInit {

  rechercheTexte = '';
  publications: Publication[] = [];
  allPublications: Publication[] = []; // Toutes les publications chargées
  displayedPublications: Publication[] = []; // Publications affichées avec pagination
  totalOffre = 0;
  totalDemande = 0;
  segmentValue: string | null = 'offre';
  secondSegmentValue: string | null = null;
  activeButton: number = 0;
  source: number = 0;
  selectedDate: Date | null = null;
  selectedFilterAll: string | null = null;
  id!: number;
  typeCompte!: string;
  user: User | null = null;

  // Variables pour infinite scroll
  currentPage = 0;
  itemsPerPage = 10;
  isLoadingMore = false;

  constructor(
    private route: ActivatedRoute,
    private userService: InscriptionService,
    private pub: PublicationserviceService,
    private popoverController: PopoverController,
    private alertController: AlertController,
    private navCtrl: NavController,
    private loadingController: LoadingController,
  ) { }

  ngOnInit() {
  }

  async ionViewWillEnter() {
    this.getGetPublications();
  }

  async onSecondSegmentChanged() {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();

    if (this.secondSegmentValue == "today") {
      this.allPublications = this.allPublications.filter(
        p => moment(p.DatePoster).format("DD-MM-YYYY") === moment().format("DD-MM-YYYY")
      );
    }
    else if (this.secondSegmentValue == "suggestion") {
      this.allPublications = this.allPublications.filter(
        p => moment(p.DatePoster).format("DD-MM-YYYY") === moment().format("DD-MM-YYYY")
      );
    }

    // Réinitialiser la pagination après le filtrage
    this.resetPagination();
    loading.dismiss();
  }

  onSegmentChanged() {
    this.secondSegmentValue = null;
    this.getQuantitePublicationByType();

    if (this.segmentValue === 'offre') {
      this.getGetOffres();
    } else if (this.segmentValue === 'demande') {
      this.getGetDemandes();
    }
    else {
      this.getGetPublications();
    }
  }

  searchOffre($event: KeyboardEvent) {

    const text = this.rechercheTexte.toLowerCase();
    this.userService.loadPublicationLocalData().then(data => {
      this.allPublications = data.filter(d =>
        (d.Description?.toLowerCase().includes(text)
          || d.Trajet?.toLowerCase().includes(text)
          || d.AdresseArrivee?.toLowerCase().includes(text)
          || d.AdresseDepart?.toLowerCase().includes(text)
          || d.NomComplet?.toLowerCase().includes(text)
          || ("" + d.Frais).includes(text)
        )
      );
      this.totalOffre = this.allPublications.length;
      this.resetPagination();
    });
  }

  searchDemande($event: KeyboardEvent) {
    
    const text = this.rechercheTexte.toLowerCase();
    this.userService.loadPublicationLocalData().then(data => {
      this.allPublications = data.filter(
        d => d.TypePublicationDescription?.toUpperCase() === "DEMANDES" &&
          (d.Description?.toLowerCase().includes(text)
            || d.Trajet?.toLowerCase().includes(text)
            || d.NomComplet?.toLowerCase().includes(text)
            || ("" + d.Frais).includes(text)
          )
      );

      this.totalDemande = this.allPublications.length;
      this.resetPagination();

    });
  }

  async getGetPublications() {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'lines-sharp-small',
      cssClass: 'controller-loading'
    });
    await loading.present();

    try {
      this.allPublications = (await this.userService.loadPublicationLocalData())
        .filter(p => !p.Accepter && !p.Statut);

      // Réinitialiser et charger les premières publications
      this.resetPagination();

      await new Promise(resolve => setTimeout(resolve, 200));

    } catch (error) {
      console.error('Erreur chargement:', error);
    } finally {
      await loading.dismiss();
    }
  }

  async getGetOffres() {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'lines-sharp-small',
      cssClass: 'controller-loading'
    });
    await loading.present();

    try {
      this.allPublications = (await this.userService.loadPublicationLocalData())
        .filter(d => d.TypePublicationDescription?.toUpperCase() === "OFFRES" && d.Statut === true && !d.Accepter);

      this.totalOffre = this.allPublications.length;
      this.resetPagination();

      await new Promise(resolve => setTimeout(resolve, 200));
    } finally {
      await loading.dismiss();
    }
  }

  async getGetDemandes() {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'lines-sharp-small',
      cssClass: 'controller-loading'
    });
    await loading.present();

    try {
      this.allPublications = (await this.userService.loadPublicationLocalData())
        .filter(d => d.TypePublicationDescription?.toUpperCase() === "DEMANDES" && d.Statut === true);

      this.totalDemande = this.allPublications.length;
      this.resetPagination();

      await new Promise(resolve => setTimeout(resolve, 200));
    } finally {
      await loading.dismiss();
    }
  }

  resetPagination() {
    this.currentPage = 0;
    this.displayedPublications = [];
    this.loadMorePublications();
  }

  // Charger 50 publications supplémentaires
  loadMorePublications() {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;

    const newPublications = this.allPublications.slice(startIndex, endIndex);

    this.displayedPublications = [...this.displayedPublications, ...newPublications];
    this.publications = this.displayedPublications;

    this.currentPage++;
  }

  // Gestionnaire pour infinite scroll
  async onIonInfinite(event: any) {
    if (this.isLoadingMore) {
      event.target.complete();
      return;
    }

    this.isLoadingMore = true;

    // Vérifier s'il reste des publications
    if (this.displayedPublications.length >= this.allPublications.length) {
      event.target.complete();
      event.target.disabled = true;
      this.isLoadingMore = false;
      return;
    }

    // Petit délai pour l'effet visuel
    await new Promise(resolve => setTimeout(resolve, 300));

    // Charger 50 publications supplémentaires
    this.loadMorePublications();

    this.isLoadingMore = false;
    event.target.complete();
  }

  getQuantitePublicationByType() {
    this.userService.loadPublicationLocalData().then(data => {
      this.totalDemande = data.filter(
        d => d.TypePublicationDescription?.toUpperCase() === "DEMANDES" && d.Statut === true
      ).length;

      this.totalOffre = data.filter(
        d => d.TypePublicationDescription?.toUpperCase() === "OFFRES" && d.Statut === true
      ).length;
    });
  }

  getPublicationsFiltres(): Publication[] {
    return this.segmentValue === 'offre'
      ? this.publications.filter(pub => pub.TypePublicationDescription === 'Offres')
      : this.publications.filter(pub => pub.TypePublicationDescription === 'Demandes');
  }

  getDifferenceDeJour(datePoste: Date | null): number {
    if (datePoste == null) {
      return 0;
    }
    const jours = moment().diff(moment(datePoste), 'days');
    return jours;
  }

  async onAccepter(id: number | null) {
    this.userService.loadPublicationLocalData().then(async data => {
      const pub = data.find(p => p.PublicationId == id);

      if (pub == null) {
        var message = "Voulez-vous vraiment accepter cet offre?";
        await this.presentAlert(message);
      } else {
        var message = `Voulez-vous vraiement accepter l'offre de ${pub.AdresseDepart} - ${pub.AdresseArrivee}`;
        await this.presentAcceptAlert(message, pub);
      }
    });
  }

  async presentAcceptAlert(message: string, data: Publication) {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: [
        {
          'text': 'Oui',
          handler: async () => {
            var pub = this.publications.find(p => p.PublicationId == data.PublicationId) ?? new Publication();

            pub.Statut = false;
            pub.Accepter = false;
            pub.DateAccepter = new Date();

            var message = "L'offre accepter avec succes!";
            await this.presentAlert(message);
          }
        },
        {
          'text': 'Non',
          'role': 'cancel'
        }
      ]
    });

    await alert.present();
  }

  setActive(filter: { index: number, label: string, action: string }) {
    this.activeButton = filter.index;

    if (filter.action == "filterByDate") {
      this.getCalendrierForSelect(this.activeButton);
    }
    else if (filter.action == "filter") {
      this.getFilterByAllForSelect(this.activeButton);
    }
  }

  async getCalendrierForSelect(event?: any) {
    const originalPublications = [...this.allPublications];

    const popover = await this.popoverController.create({
      component: PopOverDateComponent,
      event: event,
      componentProps: { publications: this.allPublications },
      translucent: true,
      backdropDismiss: true
    });

    await popover.present();

    const { data } = await popover.onWillDismiss();

    if (data && data.length > 0) {
      this.allPublications = data;
      this.resetPagination();
    } else {
      this.allPublications = originalPublications;
      this.resetPagination();
    }
  }

  async getFilterByAllForSelect(event?: any) {
    const originalPublications = [...this.allPublications];

    const popover = await this.popoverController.create({
      component: PopOverFilterByAllTypeComponent,
      componentProps: { publications: this.allPublications },
      event: event,
      translucent: true,
      backdropDismiss: true
    });

    await popover.present();

    const { data } = await popover.onWillDismiss();

    if (data && data.length > 0) {
      this.allPublications = data;
      this.resetPagination();
    } else {
      this.allPublications = originalPublications;
      this.resetPagination();

      let message = "Aucun offre trouvé pour votre filtrage!";
      this.presentAlert(message);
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
