import { Component, OnInit } from '@angular/core';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { Capacitor } from '@capacitor/core';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import * as XLSX from 'xlsx';
import { Publication } from 'src/app/Models/Publication';
import { NgForm } from '@angular/forms';
import { InscriptionService } from 'src/app/Services/inscription.service';

@Component({
  selector: 'app-produits',
  templateUrl: './produits.page.html',
  styleUrls: ['./produits.page.scss'],
  standalone: false
})
export class ProduitsPage implements OnInit {
  // Vue active: 'list' | 'stats'
  activeView: 'list' | 'stats' = 'list';

  // Affichage du formulaire
  showForm: boolean = false;
  checked: boolean = false;

  // Recherche
  showSearch: boolean = false;
  searchTerm: string = '';

  // Données
  publicationDatas: Publication[] = [];
  filteredData: Publication[] = [];

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  paginatedData: Publication[] = [];
  totalPages: number = 0;

  Math = Math;

  constructor(
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private userService: InscriptionService
  ) { }

  async ngOnInit(): Promise<void> {
    await this.initializeApp();
  }

  async initializeApp() {
    await this.getPublications();
    await this.filterTable();
  }

  // ==================== GESTION DES VUES ====================

  showListView(): void {
    this.activeView = 'list';
  }

  showStatsView(): void {
    this.activeView = 'stats';
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
  }

  toggleSearch(): void {
    this.showSearch = !this.showSearch;
    if (!this.showSearch) {
      this.clearSearch();
    }
  }

  // ==================== PAGINATION ====================

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);

    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }
    if (this.currentPage < 1 && this.filteredData.length > 0) {
      this.currentPage = 1;
    }

    this.updatePaginatedData();
  }

  updatePaginatedData(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedData = this.filteredData.slice(startIndex, endIndex);

    this.updateCheckedState();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedData();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;

    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push(-1);
        pages.push(this.totalPages);
      } else if (this.currentPage >= this.totalPages - 2) {
        pages.push(1);
        pages.push(-1);
        for (let i = this.totalPages - 3; i <= this.totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push(-1);
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) pages.push(i);
        pages.push(-1);
        pages.push(this.totalPages);
      }
    }

    return pages;
  }


  getSelectedCount(): number {
    return this.publicationDatas.filter(p => p.selected).length;
  }

  isAllSelected(): boolean {
    return this.paginatedData.length > 0 &&
      this.paginatedData.every(p => p.selected);
  }

  isSomeSelected(): boolean {
    const selectedCount = this.paginatedData.filter(p => p.selected).length;
    return selectedCount > 0 && selectedCount < this.paginatedData.length;
  }

  toggleSelectAll(event: Event): void {
    this.checked = (event.target as HTMLInputElement).checked;
    this.paginatedData.forEach(p => p.selected = this.checked);

    this.updateCheckedState();
  }

  private updateCheckedState(): void {
    const selectedCount = this.paginatedData.filter(p => p.selected).length;
    this.checked = selectedCount > 0;
  }

  // ==================== IMPORT ====================

  async importLivraison(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      await this.importFromMobile();
    } else {
      await this.importFromWeb();
    }
  }

  async importFromMobile(): Promise<void> {
    try {
      const result = await FilePicker.pickFiles({
        readData: true,
        types: [
          'application/json',
          'application/xml',
          'text/xml',
          'text/plain',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ]
      });

      if (result.files?.length) {
        const file = result.files[0];
        const content = file.data ? atob(file.data) : "";
        await this.handleFile(file.name, content);
      }
    } catch (e) {
      this.showToast('Erreur lors de l\'import', 'danger');
    }
  }

  async importFromWeb(): Promise<void> {
    return new Promise<void>((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,.xml,.edi,.txt,.xlsx,.xls';

      input.onchange = async (event: any) => {
        const file = event.target.files[0];
        if (!file) {
          return resolve();
        }

        const reader = new FileReader();

        reader.onload = async (e: any) => {
          const content = e.target.result;
          await this.handleFile(file.name, content);
          resolve();
        };

        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          reader.readAsBinaryString(file);
        } else {
          reader.readAsText(file);
        }
      };

      input.click();
    });
  }

  async handleFile(name: string, content: string): Promise<void> {
    if (name.endsWith('.json')) {
      await this.processJson(JSON.parse(content));
      this.showToast(`${this.publicationDatas.length} publications importées depuis JSON`, 'success');
      return;
    }

    if (name.endsWith('.xml')) {
      await this.processXml(content);
      this.showToast(`${this.publicationDatas.length} publications importées depuis XML`, 'success');
      return;
    }

    if (name.endsWith('.edi') || name.endsWith('.txt')) {
      await this.processEdi(content);
      this.showToast(`${this.publicationDatas.length} publications importées depuis EDI`, 'success');
      return;
    }

    if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
      const workbook = XLSX.read(content, { type: 'binary' });
      await this.processWorkbook(workbook);
      this.showToast(`${this.publicationDatas.length} publications importées depuis Excel`, 'success');
      return;
    }

    this.showToast("Type de fichier non supporté", 'danger');
  }


  async processJson(json: any[]): Promise<void> {
    const loading = await this.loadingController.create({
      message: `Import en cours... (0/${json.length})`,
      spinner: 'circles'
    });
    await loading.present();

    this.publicationDatas = [];
    const user = (await this.userService.GetUsers()).find(u => u.Statut);
    try {
      for (let i = 0; i < json.length; i++) {
        const item = json[i];
        const pub = new Publication();
        pub.UserId = user?.Id || 0;
        pub.Code = item.Code || '';
        pub.Frais = item.Frais || 0;
        pub.Description = item.Description || '';
        pub.AdresseDepart = item.AdresseDepart || '';
        pub.AdresseArrivee = item.AdresseArrivee || '';
        pub.MoyenTransport = item.MoyenTransport || 'Tout';
        pub.DatePoster = item.DatePoster || new Date();
        pub.PublicationId = item.PublicationId || null;
        pub.TypePublicationId = item.TypePublicationId || null;
        pub.TypePublicationDescription = item.TypePublicationDescription || null;
        pub.NomComplet = item.NomComplet || null;
        pub.Trajet = item.Trajet || null;
        pub.Statut = item.Statut || null;
        pub.DateArriver = item.DateArriver || null;
        pub.Accepter = item.Accepter || null;
        pub.DateAccepter = item.DateAccepter || null;
        pub.DatePoster = new Date();
        pub.Livrer = item.Livrer || null;
        pub.DateLivraison = item.DateLivraison || null;
        pub.UserIdAcceperId = item.UserIdAcceperId || null;
        pub.Longitude = item.Longitude || null;
        pub.Latitude = item.Latitude || null;
        pub.Saved = item.Saved || null;
        pub.IsClientAccepted = item.IsClientAccepted || null;

        pub.selected = false;

        const newId = await this.userService.insertPublication(pub);
        pub.Id = newId;

        loading.message = `Import en cours... (${i + 1}/${json.length})`;
      }

      this.publicationDatas = (await this.userService.loadPublicationLocalData()).filter(l => !l.Statut);

      this.publicationDatas.forEach(p => p.selected = p.selected || false);

      this.filterTable();

    } catch (error) {
      this.showToast('Erreur lors de l\'import', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async processXml(xmlString: string): Promise<void> {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlString, "application/xml");
    const publications = Array.from(xml.getElementsByTagName("Publication"));

    const loading = await this.loadingController.create({
      message: `Import en cours... (0/${publications.length})`,
      spinner: 'circles'
    });
    await loading.present();

    this.publicationDatas = [];
    const user = (await this.userService.GetUsers()).find(u => u.Statut);

    try {
      for (let i = 0; i < publications.length; i++) {
        const el = publications[i];
        const pub = new Publication();
        pub.Code = el.getElementsByTagName("Code")[0]?.textContent || '';
        pub.Description = el.getElementsByTagName("Description")[0]?.textContent || '';
        pub.UserId = parseInt(el.getElementsByTagName("UserId")[0]?.textContent || '0');
        pub.AdresseArrivee = el.getElementsByTagName("AdresseArrivee")[0]?.textContent || '';
        pub.AdresseDepart = el.getElementsByTagName("AdresseDepart")[0]?.textContent || '';
        pub.MoyenTransport = el.getElementsByTagName("MoyenTransport")[0]?.textContent || 'Tout';
        pub.Frais = parseFloat(el.getElementsByTagName("Frais")[0]?.textContent || '0');
        pub.DatePoster = new Date();
        pub.UserId = user?.Id || 0;

        pub.selected = false;

        const newId = await this.userService.insertPublication(pub);
        pub.Id = newId;

        loading.message = `Import en cours... (${i + 1}/${publications.length})`;
      }

      this.publicationDatas = (await this.userService.loadPublicationLocalData()).filter(l => !l.Statut);

      this.publicationDatas.forEach(p => p.selected = p.selected || false);

      this.filterTable();

    } catch (error) {
      this.showToast('Erreur lors de l\'import', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async processEdi(text: string): Promise<void> {
    const lines = text.split("\n").filter(l => l.trim() !== "");

    const loading = await this.loadingController.create({
      message: `Import en cours... (0/${lines.length})`,
      spinner: 'circles'
    });
    await loading.present();

    this.publicationDatas = [];

    try {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const parts = line.split("|");
        const map: any = {};

        parts.forEach(p => {
          const [key, value] = p.split("=");
          map[key.trim()] = value?.trim();
        });

        const pub = new Publication();
        pub.Code = map["Code"] || '';
        pub.Description = map["Description"] || '';
        pub.AdresseArrivee = map["AdresseArrivee"] || '';
        pub.AdresseDepart = map["AdresseDepart"] || '';
        pub.MoyenTransport = map["MoyenTransport"] || 'Tout';
        pub.Frais = parseFloat(map["Frais"] || '0');
        pub.UserId = parseInt(map["UserId"] || '0');
        pub.DatePoster = new Date();

        pub.selected = false;

        const newId = await this.userService.insertPublication(pub);
        pub.Id = newId;

        loading.message = `Import en cours... (${i + 1}/${lines.length})`;
      }

      this.publicationDatas = (await this.userService.loadPublicationLocalData()).filter(l => !l.Statut);

      this.publicationDatas.forEach(p => p.selected = p.selected || false);

      this.filterTable();

    } catch (error) {
      this.showToast('Erreur lors de l\'import', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  private async processWorkbook(workbook: XLSX.WorkBook): Promise<void> {
    const firstSheet = workbook.SheetNames[0];
    const workSheet = workbook.Sheets[firstSheet];

    const rawData = XLSX.utils.sheet_to_json(workSheet, {
      header: 1,
      raw: true,
      defval: ''
    }) as any[][];

    if (rawData.length < 2) {
      this.showToast('Fichier vide', 'warning');
      return;
    }

    const headers = rawData[0].map(h => h.toString().trim());
    const dataRows = rawData.slice(1).filter(row => row.some(cell => cell !== ''));

    const loading = await this.loadingController.create({
      message: `Import en cours... (0/${dataRows.length})`,
      spinner: 'circles'
    });
    await loading.present();

    this.publicationDatas = [];

    try {
      for (let i = 0; i < dataRows.length; i++) {
        const row = dataRows[i];
        const pub = new Publication();
        pub.Description = row[headers.indexOf("Description")]?.toString() || '';
        pub.AdresseArrivee = row[headers.indexOf("AdresseArrivee")]?.toString() || '';
        pub.MoyenTransport = row[headers.indexOf("MoyenTransport")]?.toString() || 'Tout';
        pub.AdresseDepart = row[headers.indexOf("AdresseDepart")]?.toString() || '';
        pub.UserId = parseInt(row[headers.indexOf("UserId")] || '0');
        pub.Frais = parseFloat(row[headers.indexOf("Frais")] || '0');
        pub.Code = row[headers.indexOf("Code")]?.toString() || '';
        pub.DatePoster = new Date();

        pub.selected = false;

        const newId = await this.userService.insertPublication(pub);
        pub.Id = newId;

        loading.message = `Import en cours... (${i + 1}/${dataRows.length})`;
      }

      this.publicationDatas = (await this.userService.loadPublicationLocalData()).filter(l => !l.Statut);

      this.publicationDatas.forEach(p => p.selected = p.selected || false);

      this.filterTable();

    } catch (error) {
      this.showToast('Erreur lors de l\'import', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  // ==================== AJOUTER ====================

  async addPublication(form: NgForm): Promise<void> {
    const user = (await this.userService.GetUsers()).find(u => u.Statut);

    if (form.valid && user) {
      const newpublication = new Publication();
      newpublication.Description = form.value.Description || '';
      newpublication.AdresseArrivee = form.value.AdresseArrivee || '';
      newpublication.Frais = parseFloat(form.value.Frais) || 0;
      newpublication.AdresseDepart = form.value.AdresseDepart || '';
      newpublication.MoyenTransport = form.value.MoyenTransport || '';
      newpublication.DateLivraison = form.value.DateLivraison || null;
      newpublication.DateEmbarquement = form.value.DateEmbarquement || null;
      newpublication.Code = form.value.Code || '';
      newpublication.DatePoster = new Date();
      newpublication.UserId = user.Id;

      newpublication.selected = false;

      const newId = await this.userService.insertPublication(newpublication);
      newpublication.Id = newId;

      this.publicationDatas.unshift(newpublication);
      this.filterTable();
      form.reset();
      this.showForm = false;

      this.showToast('Publication ajoutée avec succès', 'success');
    } else {
      this.showToast('Veuillez remplir tous les champs', 'warning');
    }
  }

  async getPublications() {
    const data = await this.userService.loadPublicationLocalData();
    this.publicationDatas = data.filter(l => !l.Statut);

    this.publicationDatas.forEach(p => p.selected = p.selected || false);
  }

  filterTable(): void {
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredData = [...this.publicationDatas];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredData = this.publicationDatas.filter(item => {
        return (
          item.Description?.toLowerCase().includes(term) ||
          item.AdresseArrivee?.toLowerCase().includes(term) ||
          item.AdresseDepart?.toLowerCase().includes(term) ||
          item.Code?.toLowerCase().includes(term) ||
          item.Frais?.toString().includes(term)
        );
      });
    }

    this.currentPage = 1;
    this.updatePagination();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filterTable();
  }


  validateItem(item: Publication, index: number): void {
    if (!item.Statut) {
      item.Statut = true;
      this.showToast('Publication validée avec succès', 'success');
    } else {
      this.showToast('Cette publication est déjà validée', 'warning');
    }
  }

  async validateAll(): Promise<void> {
    const selectedPubs = this.publicationDatas.filter(p => p.selected && !p.Statut);

    if (selectedPubs.length === 0) {
      this.showToast('Aucune publication à valider', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Validation',
      message: `Voulez-vous valider ${selectedPubs.length} publication(s) ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Valider',
          handler: () => {
            selectedPubs.forEach(pub => {
              pub.Statut = true;
              pub.selected = false;
            });

            this.publicationDatas = this.publicationDatas.filter(p => !p.Statut);
            this.filterTable();

            this.checked = false;

            this.showToast(`${selectedPubs.length} publication(s) validée(s)`, 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  viewDetails(item: Publication): void {
    this.showToast('Fonction en développement', 'warning');
  }

  editItem(item: Publication, index: number): void {
    this.showToast('Fonction en développement', 'warning');
  }

  async deleteItem(index: number): Promise<void> {
    const item = this.paginatedData[index];

    const alert = await this.alertController.create({
      header: 'Confirmation',
      message: 'Voulez-vous vraiment supprimer cette publication ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: async () => {
            const globalIndex = this.publicationDatas.findIndex(p => p.Id === item.Id);
            if (globalIndex !== -1) {
              // FIX: Supprimer aussi de la base de données si nécessaire
              // await this.userService.deletePublication(item.Id);

              this.publicationDatas.splice(globalIndex, 1);
            }
            this.filterTable();

            this.showToast('Publication supprimée', 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteSelected(): Promise<void> {
    const selectedPubs = this.publicationDatas.filter(p => p.selected);
    const count = selectedPubs.length;

    if (count === 0) {
      this.showToast('Aucune publication sélectionnée', 'warning');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Confirmation',
      message: `Voulez-vous vraiment supprimer ${count} publication(s) ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: async () => {
            // FIX: Supprimer de la base de données si nécessaire
            // for (const pub of selectedPubs) {
            //   await this.userService.deletePublication(pub.Id);
            // }

            this.publicationDatas = this.publicationDatas.filter(p => !p.selected);
            this.filterTable();

            this.checked = false;

            this.showToast(`${count} publication(s) supprimée(s)`, 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  // ==================== STATISTIQUES ====================

  getTotalFrais(): string {
    const total = this.publicationDatas.reduce((sum, pub) => {
      const frais = typeof pub.Frais === 'number' ? pub.Frais : 0;
      return sum + frais;
    }, 0);
    return total.toLocaleString('fr-FR');
  }

  getAverageFrais(): string {
    if (this.publicationDatas.length === 0) return '0';

    const total = this.publicationDatas.reduce((sum, pub) => {
      const frais = typeof pub.Frais === 'number' ? pub.Frais : 0;
      return sum + frais;
    }, 0);
    return (total / this.publicationDatas.length).toLocaleString('fr-FR', {
      maximumFractionDigits: 2
    });
  }

  getCompteCount(): number {
    return this.publicationDatas.filter(emp =>
      emp.Description && emp.Description.trim() !== ''
    ).length;
  }

  getValidatedCount(): number {
    return this.publicationDatas.filter(pub => pub.Statut === true).length;
  }

  getPendingCount(): number {
    return this.publicationDatas.filter(pub => !pub.Statut).length;
  }

  // ==================== TOAST ====================

  async showToast(message: string, color: string = 'primary'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color
    });
    await toast.present();
  }
}
