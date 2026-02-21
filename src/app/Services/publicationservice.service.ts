import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Publication } from '../Models/Publication';
import { Endpoint } from '../Endpoint/Endpoint';
import  moment from 'moment';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PublicationserviceService {

  constructor(private httpClient: HttpClient) { }
GetPublications(): Promise<Publication[]> {
  return this.httpClient.get<Publication[]>(Endpoint.GetPublications)
    .toPromise()
    .then(data => {
      if (!data) return [];

      // Retournez TOUTES les publications sans filtrer par Accepter
      return data.filter(d => d.Statut).sort((a, b) => {
        const dateA = a.DatePoster ? moment(a.DatePoster) : null;
        const dateB = b.DatePoster ? moment(b.DatePoster) : null;

        if (!dateA?.isValid()) return 1;
        if (!dateB?.isValid()) return -1;

        return dateB.valueOf() - dateA.valueOf();
      });
    })
    .catch(error => {
      throw error;
    });
}


  GetLivraisons(): Promise<Publication[]> {
    return this.httpClient.get<Publication[]>(Endpoint.GetPublications)
      .toPromise()
      .then(data => {
        if (!data) return [];

        // Tri du plus récent au plus ancien
        return data.filter(d => d.Statut==false && !d.Accepter).sort((a, b) => {
          const dateA = a.DatePoster ? moment(a.DatePoster) : null;
          const dateB = b.DatePoster ? moment(b.DatePoster) : null;

          if (!dateA?.isValid()) return 1;
          if (!dateB?.isValid()) return -1;

          return dateB.valueOf() - dateA.valueOf();
        });
      })
      .catch(error => {
        throw error;
      });
  }


  async GetPublication(id: number | null): Promise<Publication | null> {
    try {
      const data = await firstValueFrom(
        this.httpClient.get<Publication[]>(Endpoint.GetPublications)
      );

      const publication = data.find(d => d.PublicationId === id);

      return publication ?? null;
    } catch (e) {
      return null;
    }
  }


}
