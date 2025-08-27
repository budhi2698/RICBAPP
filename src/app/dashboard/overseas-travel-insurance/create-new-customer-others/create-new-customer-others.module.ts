import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CreateNewCustomerOthersPageRoutingModule } from './create-new-customer-others-routing.module';

import { CreateNewCustomerOthersPage } from './create-new-customer-others.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CreateNewCustomerOthersPageRoutingModule,
    ReactiveFormsModule
  ],
  declarations: [CreateNewCustomerOthersPage]
})
export class CreateNewCustomerOthersPageModule {}
