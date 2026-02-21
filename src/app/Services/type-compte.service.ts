import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TypeCompte } from '../Models/DivisionAdministratif/TypeCompte';
import { Endpoint } from '../Endpoint/Endpoint';
import { TypePermis } from '../Models/TypePermis';

@Injectable({
  providedIn: 'root'
})
export class TypeCompteService {

  constructor(private http :HttpClient) {

  }

    getTypeComptes(): Promise<TypeCompte[]> {
      return this.http.get<TypeCompte[]>(Endpoint.GetTypeComptes).toPromise().
      then(data => data ?? []).catch(() => [])
    }


  getTypeTypePermis(): Promise<TypePermis[]> {
    return this.http.get<TypePermis[]>(
      Endpoint.GetTypePermis).toPromise().then(data => data ?? []).catch(() => [])
  }


}
