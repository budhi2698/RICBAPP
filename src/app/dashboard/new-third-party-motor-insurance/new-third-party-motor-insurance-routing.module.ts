import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { NewThirdPartyMotorInsurancePage } from './new-third-party-motor-insurance.page';

const routes: Routes = [
  {
    path: '',
    component: NewThirdPartyMotorInsurancePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NewThirdPartyMotorInsurancePageRoutingModule {}
