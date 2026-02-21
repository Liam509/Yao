
export class User {
  Id :number;
  TypeCompteId: number |null;
  LocaliteId: number |null;
  Localite: string |null;
  TypeCompte: string|null;
  Statut: boolean|null;
  Nom: string|null;
  Prenom: string|null;
  Email: string|null;
  Telephone: string|null;
  Password: string|null;
  PasswordConfirmed: string|null;
  Adresse: string|null;
  Profession: string|null;
  TypePermisId: number|null;
  TypePermis: string|null;
  TypeVehiculeId: number|null;
  TypeVehicule: string|null;
  Marque: string|null;
  NoPlaque: string|null;
  NoPoliceAssurance: string|null;
  PersonneAssurance: string|null;
  DateEmissionLicense: Date|null;
  DateExpirationLicense: Date|null;
  PaysEmissionLicenseId: number|null;
  PaysEmissionLicense: string|null;
  Ninu: string|null;
  Connected: boolean|null;
  NomInstution: string|null;
  SexeId: number|null;
  SexeDescription: number|null;
  Longitude: string|null;
  Latitude: string|null;
  Bio: string|null;
  ZoneDeTravail: string|null;


  constructor() {
    this.Id = 0;
    this.TypeCompte = null;
    this.TypeCompteId = null;
    this.LocaliteId = null;
    this.Localite = null;
    this.Statut = null;
    this.Nom = null;
    this.Prenom = null;
    this.Email = null;
    this.Telephone = null;
    this.Adresse = null;
    this.Profession = null;
    this.TypePermisId = null;
    this.TypePermis = null;
    this.TypeVehiculeId = null;
    this.TypeVehicule = null;
    this.Marque = null;
    this.NoPlaque = null;
    this.NoPoliceAssurance = null;
    this.PersonneAssurance = null;
    this.DateEmissionLicense = null;
    this.DateExpirationLicense = null;
    this.PaysEmissionLicenseId = null;
    this.PaysEmissionLicense = null;
    this.Ninu = null;
    this.Connected = null;
    this.NomInstution = null;
    this.Password = null;
    this.PasswordConfirmed = null;
    this.SexeId = null;
    this.SexeDescription = null;
    this.Longitude = null;
    this.Latitude = null;
    this.Bio = null;
    this.ZoneDeTravail = null;
  }
}


