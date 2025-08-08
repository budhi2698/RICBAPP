import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BankGuaranteeValidationPageRoutingModule } from './bank-guarantee-validation-routing.module';

import { BankGuaranteeValidationPage } from './bank-guarantee-validation.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    BankGuaranteeValidationPageRoutingModule
  ],
  declarations: [BankGuaranteeValidationPage]
})
export class BankGuaranteeValidationPageModule {}
