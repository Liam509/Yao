export class Departement {
  DepartementId: number;
  Code: string;
  Description: string;
  
  constructor(DepartementId: number, Code: string, Description: string) {
    this.DepartementId = DepartementId;
    this.Code = Code;
    this.Description = Description;
  }
}
