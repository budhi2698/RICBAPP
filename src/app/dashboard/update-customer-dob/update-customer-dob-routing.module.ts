import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UpdateCustomerDobPage } from './update-customer-dob.page';

const routes: Routes = [
  {
    path: '',
    component: UpdateCustomerDobPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UpdateCustomerDobPageRoutingModule {}
