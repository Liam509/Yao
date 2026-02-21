import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InscriptionStep3Page } from './inscription-step-3.page';

describe('InscriptionStep3Page', () => {
  let component: InscriptionStep3Page;
  let fixture: ComponentFixture<InscriptionStep3Page>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InscriptionStep3Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
