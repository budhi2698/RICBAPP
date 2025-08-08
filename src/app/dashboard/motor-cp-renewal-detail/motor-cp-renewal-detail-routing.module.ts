import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MotorCpRenewalDetailPage } from './motor-cp-renewal-detail.page';

const routes: Routes = [
  {
    path: '',
    component: MotorCpRenewalDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MotorCpRenewalDetailPageRoutingModule {}
