import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OffreHomePage } from './offre-home.page';

describe('OffreHomePage', () => {
  let component: OffreHomePage;
  let fixture: ComponentFixture<OffreHomePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(OffreHomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
