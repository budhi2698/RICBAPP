import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { OverseasTravelChoosePlanPage } from './overseas-travel-choose-plan.page';

describe('OverseasTravelChoosePlanPage', () => {
  let component: OverseasTravelChoosePlanPage;
  let fixture: ComponentFixture<OverseasTravelChoosePlanPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OverseasTravelChoosePlanPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(OverseasTravelChoosePlanPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
