import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DomesticTravelInsuranceReportPage } from './domestic-travel-insurance-report.page';

const routes: Routes = [
  {
    path: '',
    component: DomesticTravelInsuranceReportPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DomesticTravelInsuranceReportPageRoutingModule {}
