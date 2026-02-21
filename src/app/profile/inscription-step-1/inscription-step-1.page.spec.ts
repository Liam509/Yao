import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InscriptionStep1Page } from './inscription-step-1.page';

describe('InscriptionStep1Page', () => {
  let component: InscriptionStep1Page;
  let fixture: ComponentFixture<InscriptionStep1Page>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InscriptionStep1Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
