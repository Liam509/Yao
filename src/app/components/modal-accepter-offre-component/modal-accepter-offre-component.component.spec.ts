import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ModalAccepterOffreComponentComponent } from './modal-accepter-offre-component.component';

describe('ModalAccepterOffreComponentComponent', () => {
  let component: ModalAccepterOffreComponentComponent;
  let fixture: ComponentFixture<ModalAccepterOffreComponentComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalAccepterOffreComponentComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalAccepterOffreComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
