import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { IonButton, IonIcon, IonChip, IonAvatar,IonLabel } from '@ionic/angular/standalone';
import { IonicModule } from "@ionic/angular";

@Component({
  selector: 'app-menu-button',
  templateUrl: './menu-button.component.html',
  styleUrls: ['./menu-button.component.scss'],
  standalone: true,
  imports: [IonAvatar, IonChip,IonLabel, CommonModule, IonButton, IonIcon]
})
export class MenuButtonComponent implements OnInit {

  @Output() filterChange = new EventEmitter<{index :number,label:string,action:string}>();

  activeButton: number  = 0;

  filters = [
    { icon: 'options', label: 'Filtrer tout',action:'filter' },
    { icon: 'calendar', label: 'Date',action:'filterByDate' },
    { icon: 'walk', label: 'Véhicule',action :'trierByDistance' }
  ];

  constructor() {}

  ngOnInit() {}

 setActive(index: number) {
  this.activeButton = index;
  const filter = this.filters[index];
  this.filterChange.emit({
    index,
    label: filter.label,
    action: filter.action
  });
}
}
