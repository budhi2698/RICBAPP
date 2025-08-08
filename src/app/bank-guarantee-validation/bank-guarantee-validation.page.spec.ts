import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { BankGuaranteeValidationPage } from './bank-guarantee-validation.page';

describe('BankGuaranteeValidationPage', () => {
  let component: BankGuaranteeValidationPage;
  let fixture: ComponentFixture<BankGuaranteeValidationPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BankGuaranteeValidationPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(BankGuaranteeValidationPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
