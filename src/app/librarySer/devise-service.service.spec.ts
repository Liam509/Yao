import { TestBed } from '@angular/core/testing';

import { DeviseServiceService } from './devise-service.service';

describe('DeviseServiceService', () => {
  let service: DeviseServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DeviseServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
