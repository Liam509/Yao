export class Localite {
  LocaliteId: number;
  CommuneId: number;
  CodeLocalite: string;
  Description: string;

  constructor(LocaliteId: number,CommuneId :number, CodeLocalite: string, Description: string) {
    this.LocaliteId = LocaliteId;
    this.CommuneId = CommuneId;
    this.CodeLocalite = CodeLocalite;
    this.Description = Description;
  }
}
