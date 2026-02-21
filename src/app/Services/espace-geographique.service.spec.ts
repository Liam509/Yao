import { TestBed } from '@angular/core/testing';

import { EspaceGeographiqueService } from './espace-geographique.service';

describe('EspaceGeographiqueService', () => {
  let service: EspaceGeographiqueService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EspaceGeographiqueService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
