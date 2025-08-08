import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MotorCpRenewalDetailPageRoutingModule } from './motor-cp-renewal-detail-routing.module';

import { MotorCpRenewalDetailPage } from './motor-cp-renewal-detail.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MotorCpRenewalDetailPageRoutingModule
  ],
  declarations: [MotorCpRenewalDetailPage]
})
export class MotorCpRenewalDetailPageModule {}
