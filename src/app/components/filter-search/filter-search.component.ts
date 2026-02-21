import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  IonCardContent,
  IonCardTitle,
  IonCard,
  IonCardHeader, IonInput, IonList, IonItem, IonSelect, IonSelectOption, IonLabel, IonContent, IonHeader, IonTitle, IonToolbar, IonSearchbar, IonCardSubtitle } from '@ionic/angular/standalone';
  import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-filter-search',
  templateUrl: './filter-search.component.html',
  styleUrls: ['./filter-search.component.scss'],
  standalone: true,
  imports: [IonCardSubtitle, IonSearchbar, IonToolbar, IonTitle, IonHeader, IonContent, IonLabel, IonItem, IonList, CommonModule, IonCard, IonCardHeader, IonCardTitle,
    IonCardContent, IonSelect, IonSelectOption,FormsModule]
})
export class FilterSearchComponent implements OnInit {

    @Input() placeholder: string = 'Rechercher';
    @Input() value: string = '';
    @Output() valueChange = new EventEmitter<string>();

  onInputChange(event: any) {

    this.value = event.detail.value;
    this.valueChange.emit(this.value);
  }
  constructor() { }

  ngOnInit() { }
}
