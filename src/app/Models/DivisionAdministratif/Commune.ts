
export class Commune {
  ArrondissementId: number;
  CommuneId: number;
  CodeCommune: string;
  Description: string;

  constructor(ArrondissementId: number,CommuneId :number, CodeCommune: string, Description: string) {
    this.CommuneId = CommuneId;
    this.ArrondissementId = ArrondissementId;
    this.CodeCommune = CodeCommune;
    this.Description = Description;
  }
}
