import { Component, Input, OnInit } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-otp-modal',
  templateUrl: './otp-modal.component.html',
  styleUrls: ['./otp-modal.component.scss'],
})
export class OtpModalComponent  implements OnInit {
  @Input() cid: string;
  status: string;

  constructor(
    private params: NavParams,
    private modalCtrl: ModalController,
    private dataService: DataService
  ) { }

  ngOnInit() {
    this.cid = this.params.data['cid'];
  }

  verifyOTP(otp){
    this.dataService.verifyOTP(otp, this.cid).subscribe((res:any) => {
      const response = res;
      const status = response[0].status;
      if(status === '1'){
        this.modalCtrl.dismiss({
          status: 'VALID'
        });
      } else {
        this.modalCtrl.dismiss({
          status: 'INVALID'
        });
      }
    });
  }
}
