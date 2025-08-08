import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { NeykorReportPage } from './neykor-report.page';

const routes: Routes = [
  {
    path: '',
    component: NeykorReportPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NeykorReportPageRoutingModule {}
