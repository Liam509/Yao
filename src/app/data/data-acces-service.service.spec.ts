import { TestBed } from '@angular/core/testing';

import { DataAccesServiceService } from './data-acces-service.service';

describe('DataAccesServiceService', () => {
  let service: DataAccesServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DataAccesServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
