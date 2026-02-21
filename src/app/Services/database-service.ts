import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private _storage: Storage | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(private storage: Storage) {}

  async initializeDatabase(): Promise<void> {
    if (this._storage) return;

    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        this._storage = await this.storage.create();

        const users = await this._storage.get('yao_users');
        if (!users) await this._storage.set('yao_users', []);

        const publications = await this._storage.get('yao_publications');
        if (!publications) await this._storage.set('yao_publications', []);

      } catch (error) {
        this._storage = null;
        throw error;
      } finally {
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  async set(key: string, value: any): Promise<void> {
    if (!this._storage) throw new Error('Storage non initialisé');
    await this._storage.set(key, value);
  }

  async get(key: string): Promise<any> {
    if (!this._storage) throw new Error('Storage non initialisé');
    return await this._storage.get(key);
  }

  async remove(key: string): Promise<void> {
    if (!this._storage) throw new Error('Storage non initialisé');
    await this._storage.remove(key);
  }

  async clear(): Promise<void> {
    if (!this._storage) throw new Error('Storage non initialisé');
    await this._storage.clear();
  }
}
