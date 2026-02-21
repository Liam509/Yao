import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InscriptionStep2Page } from './inscription-step-2.page';

describe('InscriptionStep2Page', () => {
  let component: InscriptionStep2Page;
  let fixture: ComponentFixture<InscriptionStep2Page>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InscriptionStep2Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
