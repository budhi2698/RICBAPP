import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { UpdateCustomerDobPageRoutingModule } from './update-customer-dob-routing.module';

import { UpdateCustomerDobPage } from './update-customer-dob.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UpdateCustomerDobPageRoutingModule
  ],
  declarations: [UpdateCustomerDobPage]
})
export class UpdateCustomerDobPageModule {}
