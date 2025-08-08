import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DomesticTravelInsuranceReportPageRoutingModule } from './domestic-travel-insurance-report-routing.module';

import { DomesticTravelInsuranceReportPage } from './domestic-travel-insurance-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DomesticTravelInsuranceReportPageRoutingModule
  ],
  declarations: [DomesticTravelInsuranceReportPage]
})
export class DomesticTravelInsuranceReportPageModule {}
