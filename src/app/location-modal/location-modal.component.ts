import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';

interface LocationItem {
  id: number;
  name: string;
}

@Component({
  selector: 'app-location-modal',
  templateUrl: './location-modal.component.html',
})
export class LocationModalComponent {
  departments: LocationItem[] = [
    { id: 1, name: 'Département A' },
    { id: 2, name: 'Département B' }
  ];

  allArrondissements: Record<number, LocationItem[]> = {
    1: [{ id: 11, name: 'Arr A1' }, { id: 12, name: 'Arr A2' }],
    2: [{ id: 21, name: 'Arr B1' }]
  };

  allCommunes: Record<number, LocationItem[]> = {
    11: [{ id: 111, name: 'Commune A1-1' }],
    12: [{ id: 121, name: 'Commune A2-1' }],
    21: [{ id: 211, name: 'Commune B1-1' }]
  };

  selectedDept: number | null = null;
  selectedArr: number | null = null;
  selectedCommune: number | null = null;

  arrondissements: LocationItem[] = [];
  communes: LocationItem[] = [];

  constructor(private modalCtrl: ModalController) {}

  onDeptChange() {
    this.arrondissements = this.allArrondissements[this.selectedDept!] || [];
    this.communes = [];
    this.selectedArr = null;
    this.selectedCommune = null;
  }

  onArrChange() {
    this.communes = this.allCommunes[this.selectedArr!] || [];
    this.selectedCommune = null;
  }

  confirm() {
    const deptName = this.departments.find(d => d.id === this.selectedDept)?.name;
    const arrName = this.arrondissements.find(a => a.id === this.selectedArr)?.name;
    const communeName = this.communes.find(c => c.id === this.selectedCommune)?.name;

    this.modalCtrl.dismiss({
      dept: this.selectedDept,
      arr: this.selectedArr,
      commune: this.selectedCommune,
      deptName,
      arrName,
      communeName
    });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}
