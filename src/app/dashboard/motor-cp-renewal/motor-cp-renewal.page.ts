import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-motor-cp-renewal',
  templateUrl: './motor-cp-renewal.page.html',
  styleUrls: ['./motor-cp-renewal.page.scss'],
})
export class MotorCpRenewalPage implements OnInit {
  status: string;
  message: string;
  css: string;
  loading: any;

  policyNo: string;
  paymentType: string;
  remitterCid: string;
  policys: any;
  renewButton = false;
  infoFlag = false;
  activeFlag = false;
  claimFlag = false;
  vehFlag = false;
  othersFlag = false;
  departmentCode: number;
  cidNo: string;
  customerName: string;
  polNo:any;
  addon:any;
  monthsdiff: any;
  claimRegNo: any;
  ncb:any;
  vehNo:any;

  finalBankList: any[] = [];

  emptyFlag = false;

  constructor(private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private popoverController: PopoverController,
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService) { }

  ngOnInit() {
    this.route.queryParams.subscribe((params:any) => {
      this.policyNo = params.param;
      this.remitterCid = params.remitterCid;
      this.paymentType = params.payType;
    });
    console.log('policyNo',this.policyNo);
    console.log('remitterCID',this.remitterCid);
    this.getMCPDetails();
  }
  getMCPDetails(){
    this.dataService.getMCPPrevDetails(this.policyNo).subscribe((res:any) => {
      const response = res;
      this.policys = res;
      console.log(response);

      if(this.policys.length > 0){
        this.cidNo = response[0].POL_CIVIL_ID;
        this.customerName = response[0].ASSUREDNAME;
        this.status = response[0].STATUS;
        this.addon = response[0].ADD_ON;
        this.monthsdiff = response[0].MONTHS_DIFF;
        this.claimRegNo = response[0].CLAIM_REGN_NO;
        this.ncb = response[0].NCB;
        this.vehNo = response[0].REG_NO;

        if(this.status === 'Active' && this.monthsdiff <= 1 && this.vehNo !== '-' && this.vehNo !== 'NEW' && this.vehNo !== 'BP-1' && this.vehNo !== ' '){
          if(this.claimRegNo !== '-' && this.ncb > 0){
            this.renewButton =false;
            this.infoFlag = false;
            this.activeFlag = false;
            this.claimFlag = true;
            this.othersFlag = true;
            this.vehFlag = false;
          }else{
            this.renewButton =true;
            this.infoFlag = false;
            this.activeFlag = false;
            this.claimFlag = false;
            this.othersFlag = true;
            this.vehFlag = false;
          }
        }else if(this.status ==='Active' &&  this.monthsdiff > 1){
          this.renewButton =false;
          this.infoFlag = false;
          this.activeFlag = true;
          this.claimFlag = false;
          this.othersFlag = true;
          this.vehFlag = false;
        }else if(this.status ==='Expired'){
          this.renewButton =false;
          this.infoFlag = true;
          this.activeFlag = false;
          this.claimFlag = false;
          this.othersFlag = true;
          this.vehFlag = false;
        }else{
          this.renewButton =false;
          this.infoFlag = false;
          this.activeFlag = false;
          this.claimFlag = false;
          this.othersFlag = false;
          this.vehFlag = true;
        }
      }
    }),(error => {
      console.error(error);
      this.status = 'Error';
      this.message = 'Problem occured while fetching data. Please check your internet connection and try again';
      this.css = 'alert-error';
      this.presentAlert();
    });
  }
  async renew(policyNo){
    const alert = await this.alertCtrl.create({
      header: 'Confirmation',
      message: 'Is the policy holder/insured the registered owner?”  ',
      cssClass: 'alert-success',
      buttons: [
        {
          text: 'YES',
          handler: () => {
            let navigationExtras: NavigationExtras = {
              queryParams: {
                param: policyNo,
                remitterCid: this.remitterCid
              }
            };
            this.router.navigate(['/dashboard/motor-cp-renewal-detail'], navigationExtras);
          }
        },
        {
          text: 'NO',
          handler: () => {
            this.status = 'Alert';
            this.message = 'Please visit nearest RICB to change the insured name to the new registered owner';
            this.css = 'alert-warning';
            this.presentAlert();
          }
        }
      ],
      backdropDismiss: false
    });
      await alert.present();
  }


  back() {
    //this.navCtrl.navigateForward('/dashboard');
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: this.policyNo,
        cid: this.remitterCid,
        type: 'general'
      }
    };
    this.router.navigate(['/dashboard/common'], navigationExtras);
  }

  async openPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: PopoverPage,
      event: ev,
      translucent: true,
      cssClass: 'my-custom-class',
      mode: 'md',
      showBackdrop: false
    });
    return await popover.present();
  }

  presentLoading() {
    this.loading = this.loadingCtrl.create({
      message: 'Please wait, loading details',
      spinner: 'bubbles'
    }).then((res) => {
      res.present();
      res.onDidDismiss().then((dis) => {});
    });
  }

  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }

  async presentAlert() {
    const alert = await this.alertCtrl.create({
    header: this.status.toUpperCase(),
    message: this.message,
    cssClass: this.css,
    buttons: ['OK']
  });
    await alert.present();
  }

  async insuredAlert() {
    const alert = await this.alertCtrl.create({
    message: this.message,
    cssClass: this.css,
    buttons: ['OK']
  });
    await alert.present();
  }

  complete(){
    sessionStorage.setItem('cidNo', this.cidNo);
    this.router.navigate(['/dashboard/']);
  }

}
