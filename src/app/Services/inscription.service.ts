import { Injectable } from '@angular/core';
import { User } from '../Models/User';
import { Publication } from '../Models/Publication';
import { DatabaseService } from './database-service';
import moment from 'moment';

@Injectable({
  providedIn: 'root'
})
export class InscriptionService {
  private readonly USERS_KEY = 'yao_users';
  private readonly PUBLICATIONS_KEY = 'yao_publications';

  constructor(private databaseService: DatabaseService) {
  }


  async insertUser(user: User): Promise<number> {

    try {
      const users = await this.GetUsers();
      const newId = users.length > 0 ? Math.max(...users.map(u => u.Id || 0)) + 1 : 1;

      user.Id = newId;
      users.push(user);
      await this.databaseService.set(this.USERS_KEY, users);
      return newId;
    } catch (ex) {
      return -1;
    }
  }

  async updateUser(user: User): Promise<number> {
    try {
      const users = await this.GetUsers();
      const index = users.findIndex(u => u.Id === user.Id);

      if (index === -1) return 0;

      users[index] = user;
      await this.databaseService.set(this.USERS_KEY, users);

      const currentUser = await this.databaseService.get(this.USERS_KEY);
      if (currentUser?.Id === user.Id) {
        await this.databaseService.set(this.USERS_KEY, user);
      }

      return 1;
    } catch (ex) {
      return -1;
    }
  }

  async getUser(userId: number): Promise<User> {
    try {
      const users = await this.GetUsers();
      const user = users.find(u => u.Id === userId);
      return user ? Object.assign(new User(), user) : new User();
    } catch (error) {
      return new User();
    }
  }

  async GetUser(): Promise<User> {
    try {
      const currentUser = await this.databaseService.get(this.USERS_KEY);

      if (currentUser?.Id) {
        return Object.assign(new User(), currentUser);
      }

      const users = await this.GetUsers();
      if (users.length === 0) return new User();

      return Object.assign(new User(), users[users.length - 1]);
    } catch (error) {
      return new User();
    }
  }

  async GetUsers(): Promise<User[]> {
    try {
      const users = await this.databaseService.get(this.USERS_KEY);
      return Array.isArray(users) ? users : [];
    } catch (error) {
      return [];
    }
  }

  async deleteUser(id: number): Promise<number> {
    try {
      const users = await this.GetUsers();
      const filteredUsers = users.filter(u => u.Id !== id);

      if (users.length === filteredUsers.length) return 0;

      await this.databaseService.set(this.USERS_KEY, filteredUsers);

      const currentUser = await this.databaseService.get(this.USERS_KEY);
      if (currentUser?.Id === id) {
        await this.databaseService.remove(this.USERS_KEY);
      }

      return 1;
    } catch (error) {
      return 0;
    }
  }

  async findUserByEmail(email: string): Promise<User | null> {
    try {
      const users = await this.GetUsers();
      const user = users.find(u => u.Email?.toLowerCase() === email.toLowerCase());
      return user ? Object.assign(new User(), user) : null;
    } catch (error) {
      return null;
    }
  }

  async findUserByPhone(telephone: string): Promise<User | null> {
    try {
      const users = await this.GetUsers();
      const user = users.find(u => u.Telephone === telephone);
      return user ? Object.assign(new User(), user) : null;
    } catch (error) {
      return null;
    }
  }

  // ============= PUBLICATIONS =============

  async insertPublication(publication: Publication): Promise<number> {
    try {
      const publications = await this.loadPublicationLocalData();

      if (publication.Id != null) {
        const index = publications.findIndex(p => p.Id === publication.Id);

        if (index !== -1) {
          publications[index] = publication;
          await this.databaseService.set(this.PUBLICATIONS_KEY, publications);
          return publication.Id;
        }
      }

      const newId = publications.length > 0
        ? Math.max(...publications.map(p => p.Id || 0)) + 1
        : 1;

      publication.Id = newId;
      publications.push(publication);
      await this.databaseService.set(this.PUBLICATIONS_KEY, publications);

      return newId;
    } catch (ex) {
      return -1;
    }
  }

  async deletePublication(publicationId: number): Promise<boolean> {
    try {
      const publications = await this.loadPublicationLocalData();
      const index = publications.findIndex(p => p.Id === publicationId);

      if (index !== -1) {
        publications.splice(index, 1);
        await this.databaseService.set(this.PUBLICATIONS_KEY, publications);
        return true;
      }

      return false;
    } catch (ex) {
      return false;
    }
  }

  async GetLivraisons(): Promise<Publication[]> {
    try {
      const publications = await this.databaseService.get(this.PUBLICATIONS_KEY);

      if (!Array.isArray(publications)) return [];

      return publications
        .filter(d => d.Statut === false && !d.Accepter)
        .sort((a, b) => {
          const dateA = a.DatePoster ? moment(a.DatePoster) : null;
          const dateB = b.DatePoster ? moment(b.DatePoster) : null;

          if (!dateA?.isValid()) return 1;
          if (!dateB?.isValid()) return -1;

          return dateB.valueOf() - dateA.valueOf();
        });
    } catch (error) {
      return [];
    }
  }

  async loadPublicationLocalData(): Promise<Publication[]> {
    try {
      const publications = await this.databaseService.get(this.PUBLICATIONS_KEY);
      return Array.isArray(publications) ? publications : [];
    } catch (error) {
      return [];
    }
  }

  async clearPublications(): Promise<void> {
    try {
      await this.databaseService.remove(this.PUBLICATIONS_KEY);
    } catch (error) {}
  }

  // ============= UTILITAIRES =============

  async exportData(): Promise<{ users: User[], publications: Publication[] }> {
    try {
      const users = await this.GetUsers();
      const publications = await this.loadPublicationLocalData();
      return { users, publications };
    } catch (error) {
      return { users: [], publications: [] };
    }
  }

  async importData(data: { users: User[], publications: Publication[] }): Promise<boolean> {
    try {
      if (data.users?.length > 0) {
        await this.databaseService.set(this.USERS_KEY, data.users);
      }

      if (data.publications?.length > 0) {
        await this.databaseService.set(this.PUBLICATIONS_KEY, data.publications);
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  async getStats(): Promise<{ userCount: number, publicationCount: number }> {
    try {
      const users = await this.GetUsers();
      const publications = await this.loadPublicationLocalData();

      return {
        userCount: users.length,
        publicationCount: publications.length
      };
    } catch (error) {
      return { userCount: 0, publicationCount: 0 };
    }
  }

  async clearAllData(): Promise<void> {
    try {
      await this.databaseService.clear();
    } catch (error) {}
  }
}
