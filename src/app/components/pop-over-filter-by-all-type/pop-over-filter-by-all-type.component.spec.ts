import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { PopOverFilterByAllTypeComponent } from './pop-over-filter-by-all-type.component';

describe('PopOverFilterByAllTypeComponent', () => {
  let component: PopOverFilterByAllTypeComponent;
  let fixture: ComponentFixture<PopOverFilterByAllTypeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PopOverFilterByAllTypeComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(PopOverFilterByAllTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
