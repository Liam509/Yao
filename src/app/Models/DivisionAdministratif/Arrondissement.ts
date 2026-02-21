export class Arrondissement {
  ArrondissementId: number;
  DepartementId: number;
  CodeArrondissement: string;
  Description: string;

  constructor(ArrondissementId: number,DepartementId :number, CodeArrondissement: string, Description: string) {
    this.ArrondissementId = ArrondissementId;
    this.DepartementId = DepartementId;
    this.CodeArrondissement = CodeArrondissement;
    this.Description = Description;
  }
}
