import { Component, OnInit } from '@angular/core';
import { DataService } from '../core/data.service';

@Component({
  selector: 'app-bank-guarantee-validation',
  templateUrl: './bank-guarantee-validation.page.html',
  styleUrls: ['./bank-guarantee-validation.page.scss'],
})
export class BankGuaranteeValidationPage implements OnInit {
  BG_LAN:string;

  BG_data:any;

  constructor(private dataService:DataService) { }

  ngOnInit() {
  }

  validate(){
    const bgLAN = this.BG_LAN;

    this.dataService.BG_StatusValidation(bgLAN).subscribe(
      (data) => {
        this.BG_data = data;
        console.log(data);
      },
      (error) => {
        console.error(error);
      }
    );
  }

}
