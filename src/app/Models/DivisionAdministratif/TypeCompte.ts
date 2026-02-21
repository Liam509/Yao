export class TypeCompte{
  TypeCompteId :number;
  Code: string;
  Description: string;
  Statut: boolean;

  constructor(TypeCompteId: number, Code: string, Description: string,Statut:boolean) {
    this.TypeCompteId = TypeCompteId;
    this.Code = Code;
    this.Description = Description;
    this.Statut = Statut;

}
}
