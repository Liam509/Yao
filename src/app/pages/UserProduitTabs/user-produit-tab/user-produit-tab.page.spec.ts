import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProduitTabPage } from './user-produit-tab.page';

describe('UserProduitTabPage', () => {
  let component: UserProduitTabPage;
  let fixture: ComponentFixture<UserProduitTabPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UserProduitTabPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
