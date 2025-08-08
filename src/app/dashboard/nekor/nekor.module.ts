import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { NekorPageRoutingModule } from './nekor-routing.module';

import { NekorPage } from './nekor.page';
import { AddPligrimsComponent } from './add-pligrims/add-pligrims.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NekorPageRoutingModule,
    ReactiveFormsModule
  ],
  declarations: [NekorPage,AddPligrimsComponent]
})
export class NekorPageModule {}
