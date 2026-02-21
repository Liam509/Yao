// src/app/components/iteration-maps/iteration-maps.component.ts
import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  OnInit
} from '@angular/core';
import { AlertController, LoadingController, IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';

import * as L from 'leaflet';
import 'leaflet-routing-machine';

declare global {
  namespace L {
    namespace Routing {
      function control(options: any): Control;
      class Control extends L.Control {
        setWaypoints(waypoints: L.LatLng[]): this;
      }
    }
  }
}

@Component({
  selector: 'app-iteration-maps',
  standalone: true,
  templateUrl: './iteration-maps.component.html',
  styleUrls: ['./iteration-maps.component.scss'],
  imports: [IonicModule, FormsModule, CommonModule, HttpClientModule],
})
export class IterationMapsComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input() destination: [number, number] | null = null;
  @Input() clickable: boolean = true;
  @Input() showSearch: boolean = false;
  @Output() distanceChanged = new EventEmitter<number>();
  @Output() positionSelected = new EventEmitter<any>();

  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef;

  private map: L.Map | undefined;
  private watchId: number | undefined;
  private userMarker: L.Marker | undefined;
  private selectedMarker: L.Marker | undefined;
  private routingControl: L.Routing.Control | undefined;
  private errorCount = 0;
  private readonly MAX_ERRORS = 3;

  distance: number = 0;
  selectedPosition: any = null;
  searchQuery: string = '';
  searchResults: any[] = [];

  constructor(
    private alertController: AlertController,
    private loadingController: LoadingController,
    private http: HttpClient  // ✅ Ajout de HttpClient
  ) { }

  ngOnInit(): void {
    this.validateDestination();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
    }, 150);
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  private validateDestination(): void {
    if (this.destination) {
      const [lat, lng] = this.destination;
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        this.destination = null;
        this.presentAlert("Destination invalide, utilisation des coordonnées par défaut");
      }
    }
  }

  private async initMap(): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Chargement en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();

    if (navigator.geolocation) {
      await loading.dismiss();

      if (this.clickable && this.destination) {
        this.loadMap(this.destination[0], this.destination[1]);
        return;
      }

      this.watchId = navigator.geolocation.watchPosition(
        (position) => this.handlePositionSuccess(position),
        (error) => this.handlePositionError(error),
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000
        }
      );
    } else {
      await loading.dismiss();
      this.loadMap(48.8566, 2.3522);
      this.presentAlert("Géolocalisation non supportée");
    }
  }

  private handlePositionSuccess(position: GeolocationPosition): void {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    if (!this.map) {
      this.loadMap(lat, lng);
    } else {
      this.updateUserLocation(lat, lng);
    }
    this.errorCount = 0;
  }

  private handlePositionError(error: GeolocationPositionError): void {
    this.errorCount++;

    if (this.errorCount === 1 && !this.map) {
      this.loadMap(18.5944, -72.3074);
    }

    if (this.errorCount >= this.MAX_ERRORS && typeof this.watchId === 'number') {
      navigator.geolocation.clearWatch(this.watchId);
    }

    return;
  }

  private loadMap(lat: number, lng: number): void {
    if (!this.mapContainer?.nativeElement) {
      return;
    }

    this.map = L.map(this.mapContainer.nativeElement).setView([lat, lng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    const customIcon = L.icon({
      iconUrl: 'assets/icon/location-outline.svg',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    this.userMarker = L.marker([lat, lng], { icon: customIcon }).addTo(this.map);

    if (this.clickable) {
      this.map.on('click', (e: L.LeafletMouseEvent) => {
        this.onMapClick(e.latlng.lat, e.latlng.lng);
      });

      this.map.getContainer().style.cursor = 'crosshair';
    } else {
      this.drawRoute([lat, lng]);
    }

    // ✅ Forcer le redimensionnement
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);
  }

  private onMapClick(lat: number, lng: number): void {
    const step = 0.09;
    const roundedLat = Math.round(lat / step) * step;
    const roundedLng = Math.round(lng / step) * step;

    this.selectedPosition = {
      lat: roundedLat,
      lng: roundedLng
    };

    this.addSelectedMarker(roundedLat, roundedLng);
    this.reverseGeocode(roundedLat, roundedLng);
  }

  private addSelectedMarker(lat: number, lng: number): void {
    if (!this.map) return;

    if (this.selectedMarker) {
      this.map.removeLayer(this.selectedMarker);
    }

    const selectedIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    this.selectedMarker = L.marker([lat, lng], {
      icon: selectedIcon,
      draggable: true
    }).addTo(this.map);

    this.selectedMarker.on('dragend', (e: any) => {
      const position = e.target.getLatLng();
      this.onMapClick(position.lat, position.lng);
    });

    this.map.setView([lat, lng], this.map.getZoom());
  }

  // ✅ Géocodage inverse avec HttpClient
  private async reverseGeocode(lat: number, lng: number): Promise<void> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;

      const data = await firstValueFrom(
        this.http.get<any>(url, {
          headers: {
            'User-Agent': 'YaoApp/1.0',
            'Accept-Language': 'fr'
          }
        })
      );

      if (this.selectedPosition) {
        this.selectedPosition.address = data.display_name;
      }
    } catch (error) {
      console.error('Erreur géocodage inverse:', error);
      // En cas d'erreur, afficher juste les coordonnées
      if (this.selectedPosition) {
        this.selectedPosition.address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      }
    }
  }

  // ✅ Recherche d'adresse avec HttpClient
  async onSearchAddress(): Promise<void> {
    if (this.searchQuery.length < 3) {
      this.searchResults = [];
      return;
    }

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(this.searchQuery)}&countrycodes=ht&limit=5`;

      this.searchResults = await firstValueFrom(
        this.http.get<any[]>(url, {
          headers: {
            'User-Agent': 'YaoApp/1.0',
            'Accept-Language': 'fr'
          }
        })
      );
    } catch (error) {
      console.error('Erreur recherche:', error);
      this.searchResults = [];
    }
  }

  selectSearchResult(result: any): void {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    this.onMapClick(lat, lng);
    this.searchResults = [];
    this.searchQuery = '';
  }

  async useCurrentLocation(): Promise<void> {
    if (!navigator.geolocation) {
      this.presentAlert('Géolocalisation non supportée');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.onMapClick(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        this.presentAlert('Impossible d\'obtenir votre position actuelle');
      }
    );
  }

  confirmPosition(): void {
    if (this.selectedPosition) {
      this.positionSelected.emit(this.selectedPosition);
    }
  }

  private updateUserLocation(lat: number, lng: number): void {
    if (this.userMarker) {
      this.userMarker.setLatLng([lat, lng]);
    }

    if (this.routingControl) {
      this.map?.removeControl(this.routingControl);
    }

    this.drawRoute([lat, lng]);
  }

  private drawRoute(start: [number, number]): void {
    if (!this.map) {
      return;
    }

    const dest = this.getDestination();
    if (!dest) {
      this.presentAlert("Destination géographique non disponible pour ce produit!");
      return;
    }

    try {
      this.calculateDistance(start, dest);

      this.routingControl = L.Routing.control({
        waypoints: [
          this.createLatLng(start[0], start[1]),
          this.createLatLng(dest[0], dest[1])
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        createMarker: () => null,
      }).addTo(this.map!);

    } catch (error) {
      this.presentAlert("Erreur lors du traçage de l'itinéraire!");
    }
  }

  private getDestination(): [number, number] | null {
    if (this.destination && this.destination[0] !== 0 && this.destination[1] !== 0) {
      return this.destination;
    }
    return null;
  }

  private calculateDistance(start: [number, number], dest: [number, number]): void {
    try {
      const startLatLng = this.createLatLng(start[0], start[1]);
      const destLatLng = this.createLatLng(dest[0], dest[1]);

      const distanceInMeters = this.map?.distance(startLatLng, destLatLng) ?? 0;
      this.distance = Math.round(distanceInMeters) / 1000;

      this.distanceChanged.emit(this.distance);
    } catch (error) {
      this.presentAlert("Erreur lors du calcul de distance!");
    }
  }

  private createLatLng(lat: number, lng: number): L.LatLng {
    return L.latLng(lat, lng);
  }

  public async resizeMap(): Promise<void> {
    if (this.map) {
      try {
        setTimeout(() => {
          this.map?.invalidateSize();
        }, 100);
      } catch (error) {
        console.error("Erreur redimensionnement carte:", error);
      }
    }
  }

  private cleanup(): void {
    if (typeof this.watchId === 'number') {
      navigator.geolocation.clearWatch(this.watchId);
    }

    if (this.routingControl && this.map) {
      this.map.removeControl(this.routingControl);
    }

    if (this.selectedMarker && this.map) {
      this.map.removeLayer(this.selectedMarker);
    }

    if (this.map) {
      this.map.remove();
    }

    this.userMarker = undefined;
    this.selectedMarker = undefined;
    this.routingControl = undefined;
    this.map = undefined;
    this.watchId = undefined;
  }

  async presentAlert(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: "Message",
      message: message,
      buttons: ['Fermer']
    });
    await alert.present();
  }
}
