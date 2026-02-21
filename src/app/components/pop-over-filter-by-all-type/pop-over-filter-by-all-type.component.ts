import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { IonContent, IonItem, IonList, IonSelect, IonSelectOption, IonIcon, IonCheckbox, IonLabel, IonButton } from "@ionic/angular/standalone";
import { CommonModule } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import  moment from 'moment';

@Component({
  selector: 'app-pop-over-filter-by-all-type',
  templateUrl: './pop-over-filter-by-all-type.component.html',
  imports: [IonButton, IonLabel, IonCheckbox, IonIcon, IonItem, IonContent, IonContent, IonSelect, IonSelectOption, IonList, CommonModule, FormsModule],
  styleUrls: ['./pop-over-filter-by-all-type.component.scss'],
})
export class PopOverFilterByAllTypeComponent implements OnInit {
  @Output() filterChange = new EventEmitter<{ index: number, label: string, action: string }>();
  @Input() publications: any[] = [];

  activeButton: number = 0;

  filters = [
    { icon: 'card-sharp', label: 'Prix', action: 'filterByPrix', value: 'Prix', selected: false },
    { icon: 'location-sharp', label: 'Provenance -> Destination', action: 'filterByProvADest', value: 'Provenance', selected: false },
    { icon: 'location-sharp', label: 'Destination -> Provenance', action: 'filterByDestAProv', value: 'Destination', selected: false },
    { icon: 'calendar-sharp', label: 'Date', action: 'filterByDate', value: 'Date', selected: false },
  ];

  constructor(private popoverCtrl: PopoverController) { }

  ngOnInit() { }


  setActive(index: number) {
    this.activeButton = index;
    this.filterChange.emit({ index, label: this.filters[index].action, action: this.filters[index].action });
  }

  applyFilters(item: boolean =true) {
    let result = [...this.publications];

    const selectedFilters = this.filters.filter(f => f.selected);
    result.sort((a, b) => {
  // Tri par prix si activé

  if (selectedFilters.some(p => p.action === 'filterByPrix')) {
    const diff = (b.Frais ?? 0) - (a.Frais ?? 0);
    if (diff !== 0) return diff;
  }

  // Tri par date si activé
  if (selectedFilters.some(p => p.action === 'filterByDate')) {
    const diff = moment(b.DatePoster).valueOf() - moment(a.DatePoster).valueOf();
    if (diff !== 0) return diff;
  }

  // Tri par Adresse si activé
  if (selectedFilters.some(p => p.action === 'filterByProvADest')) {
    const diff = a.AdresseDepart.localeCompare(b.AdresseDepart);
    if (diff !== 0) return diff;
  }

  if (selectedFilters.some(p => p.action === 'filterByDestAProv')) {
    const diff = b.AdresseDepart.localeCompare(a.AdresseDepart);
    if (diff !== 0) return diff;
  }

  return 0; // égalité
});

    if (item == true) {
      this.popoverCtrl.dismiss(result);

    }
  }
}
