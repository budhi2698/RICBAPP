import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { NeykorReportPageRoutingModule } from './neykor-report-routing.module';

import { NeykorReportPage } from './neykor-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NeykorReportPageRoutingModule
  ],
  declarations: [NeykorReportPage]
})
export class NeykorReportPageModule {}
