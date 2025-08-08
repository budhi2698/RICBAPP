import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UpdateBusinessProfilePage } from './update-business-profile.page';

const routes: Routes = [
  {
    path: '',
    component: UpdateBusinessProfilePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UpdateBusinessProfilePageRoutingModule {}
