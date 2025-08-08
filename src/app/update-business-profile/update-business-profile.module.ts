import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { UpdateBusinessProfilePageRoutingModule } from './update-business-profile-routing.module';

import { UpdateBusinessProfilePage } from './update-business-profile.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UpdateBusinessProfilePageRoutingModule,
    ReactiveFormsModule,
    FormsModule
  ],
  declarations: [UpdateBusinessProfilePage]
})
export class UpdateBusinessProfilePageModule {}
