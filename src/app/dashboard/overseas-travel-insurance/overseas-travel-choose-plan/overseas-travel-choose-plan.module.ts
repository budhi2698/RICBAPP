import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OverseasTravelChoosePlanPageRoutingModule } from './overseas-travel-choose-plan-routing.module';

import { OverseasTravelChoosePlanPage } from './overseas-travel-choose-plan.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OverseasTravelChoosePlanPageRoutingModule
  ],
  declarations: [OverseasTravelChoosePlanPage]
})
export class OverseasTravelChoosePlanPageModule {}
