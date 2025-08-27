import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CreateNewCustomerOthersPage } from './create-new-customer-others.page';

const routes: Routes = [
  {
    path: '',
    component: CreateNewCustomerOthersPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CreateNewCustomerOthersPageRoutingModule {}
