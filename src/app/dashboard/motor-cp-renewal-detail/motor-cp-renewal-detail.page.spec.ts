import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { MotorCpRenewalDetailPage } from './motor-cp-renewal-detail.page';

describe('MotorCpRenewalDetailPage', () => {
  let component: MotorCpRenewalDetailPage;
  let fixture: ComponentFixture<MotorCpRenewalDetailPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MotorCpRenewalDetailPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MotorCpRenewalDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
