import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { NewThirdPartyMotorInsurancePage } from './new-third-party-motor-insurance.page';

describe('NewThirdPartyMotorInsurancePage', () => {
  let component: NewThirdPartyMotorInsurancePage;
  let fixture: ComponentFixture<NewThirdPartyMotorInsurancePage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ NewThirdPartyMotorInsurancePage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(NewThirdPartyMotorInsurancePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
