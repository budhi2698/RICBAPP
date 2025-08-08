import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { NewThirdPartyMotorInsurancePageRoutingModule } from './new-third-party-motor-insurance-routing.module';

import { NewThirdPartyMotorInsurancePage } from './new-third-party-motor-insurance.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NewThirdPartyMotorInsurancePageRoutingModule
  ],
  declarations: [NewThirdPartyMotorInsurancePage]
})
export class NewThirdPartyMotorInsurancePageModule {}
