import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OverseasTravelChoosePlanPage } from './overseas-travel-choose-plan.page';

const routes: Routes = [
  {
    path: '',
    component: OverseasTravelChoosePlanPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OverseasTravelChoosePlanPageRoutingModule {}
