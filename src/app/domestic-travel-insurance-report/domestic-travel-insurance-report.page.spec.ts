import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { DomesticTravelInsuranceReportPage } from './domestic-travel-insurance-report.page';

describe('DomesticTravelInsuranceReportPage', () => {
  let component: DomesticTravelInsuranceReportPage;
  let fixture: ComponentFixture<DomesticTravelInsuranceReportPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DomesticTravelInsuranceReportPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(DomesticTravelInsuranceReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
