import { Injectable } from '@angular/core';
import { Device } from '@capacitor/device';

@Injectable({
  providedIn: 'root'
})
export class DeviceService {

  constructor() {}

  async IsDeviceMobile(): Promise<boolean> {
    const info = await Device.getInfo();

    if (info.platform === 'ios' || info.platform === 'android') {
      return true;
    } else {
      return false;
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class DeviseServiceService {

  constructor() { }

    async isDeviceMobile(): Promise<boolean> {
    const info = await Device.getInfo();

    // Si on est sur un appareil mobile (iOS ou Android)
    if (info.platform === 'ios' || info.platform === 'android') {
      return true;
    } else {
      return false;
    }
  }
}
