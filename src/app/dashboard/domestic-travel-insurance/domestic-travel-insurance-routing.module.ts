import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DomesticTravelInsurancePage } from './domestic-travel-insurance.page';
import { AddPassangerComponent } from './add-passanger/add-passanger.component';

const routes: Routes = [
  {
    path: '',
    component: DomesticTravelInsurancePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DomesticTravelInsurancePageRoutingModule {}
