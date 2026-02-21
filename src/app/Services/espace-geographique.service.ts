import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Endpoint } from '../Endpoint/Endpoint';
import { Commune } from '../Models/DivisionAdministratif/Commune';
import { Arrondissement } from '../Models/DivisionAdministratif/Arrondissement';
import { Departement } from '../Models/DivisionAdministratif/Departement';
import { TypePermis } from '../Models/TypePermis';
import { Localite } from '../Models/DivisionAdministratif/Localite';

@Injectable({
  providedIn: 'root'
})
export class EspaceGeographiqueService {

  constructor(private http: HttpClient) {
  }


  getCommunes(): Promise<Commune[]> {
    return this.http.get<Commune[]>
    (Endpoint.GetCommunes).toPromise().then(data => data ?? []).catch(() => [])
  }


  getLocalites(): Promise<Localite[]> {
    return this.http.get<Localite[]>(Endpoint.GetLocalites).toPromise().then(data => data ?? []).catch(() => [])
  }


  getArrondissements(): Promise<Arrondissement[]> {
    return this.http.get<Arrondissement[]>
      (Endpoint.GetArrondissements).toPromise().then(data => data ?? []).catch(() => [])
  }


  getDepartements(id :any): Promise<Departement[]> {

    if (id) {
      return this.http.get<Departement[]>(Endpoint.GetDepartements)
        .toPromise().then(data => data?.filter(e => e.DepartementId == id) ?? []).catch(() => [])
    }

    return this.http.get<Departement[]>(Endpoint.GetDepartements)
      .toPromise().then(data => data ?? []).catch(() => [])
  }
}
