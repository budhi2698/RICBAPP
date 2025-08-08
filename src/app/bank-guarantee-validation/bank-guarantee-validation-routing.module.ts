import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { BankGuaranteeValidationPage } from './bank-guarantee-validation.page';

const routes: Routes = [
  {
    path: '',
    component: BankGuaranteeValidationPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BankGuaranteeValidationPageRoutingModule {}
