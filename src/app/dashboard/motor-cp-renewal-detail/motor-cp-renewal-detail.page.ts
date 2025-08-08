import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-motor-cp-renewal-detail',
  templateUrl: './motor-cp-renewal-detail.page.html',
  styleUrls: ['./motor-cp-renewal-detail.page.scss'],
})
export class MotorCpRenewalDetailPage implements OnInit {
  status: string;
  message: string;
  css: string;
  loading: any;

  policyNo: string;
  paymentType: string;
  remitterCid: string;
  policys: any;
  paymentOption = false;
  payButton = false;
  statusMessage = false;
  amtToPay = false;
  departmentCode: number;
  amountToPay: number;
  cidNo: string;
  customerName: string;
  polNo:any;
  premiumAmount: any;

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
    this.getMotorInsuranceDetails();
  }
  getMotorInsuranceDetails(){
    this.presentLoading();
    this.paymentOption = true;
    this.dataService.getMotorMcpInsuranceDetails(this.policyNo).subscribe((res:any) => {
      const response = res;
      this.policys = res;
      this.hideLoader();

      console.log(response);

      if(this.policys.length > 0){
        this.cidNo = response[0].POL_CIVIL_ID;
        this.customerName = response[0].ASSUREDNAME;
        // this.amountToPay = response[0].PREMIUM;

          this.payButton = true;
          this.statusMessage = false;
          this.payButton = false;
          this.statusMessage = true;
          this.departmentCode = 7;
          this.amountToPay = 1;

          console.log('cidNo',this.cidNo);
          console.log('remitter',this.remitterCid);
        }else{
          this.status = 'Error';
          this.message = 'Proposal is not created. Call 1818 or visit our nearest office.';
          this.css = 'alert-error';
          this.presentAlert();
        }
    }),(error => {
      console.error(error);
      this.status = 'Error';
      this.message = 'Problem occured while fetching data. Please check your internet connection and try again';
      this.css = 'alert-error';
      this.presentAlert();
    });
  }

  confirmpayment(){
    if(this.amountToPay === 0 || this.amountToPay < 0){
      this.status = 'Warning';
      this.message = 'Invalid amount, please try again with a valid amount';
      this.css = 'alert-warning';
      this.presentAlert();
    } else {
      this.confirmationAlert();
    }
  }

  processPayment() {
    console.log("hitting the process payment")
    // this.presentLoading();
    const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);
    this.dataService.postPayment(this.cidNo, this.customerName, this.departmentCode, this.policyNo, this.amountToPay, orderNo, this.remitterCid)
      .subscribe(
        (Response: any) => {
          const response = Response
          console.log(JSON.stringify(response.status) + "response")
          if (response.status === 1) {
            // this.dataService.sendARRequest(this.amountToPay)
            console.log("htting second")
            this.dataService.sendARRequest(this.amountToPay)
              .subscribe(
                (response: any) => {
                  const finalCheckSum = response[0].arresponse.toString();
                  const checkSumString = finalCheckSum.split('&');
                  console.log(response[0].arresponse)
                  const txnId = checkSumString[0].split('=');
                  const status = checkSumString[1].split('=');
                  if (status[1] === 'Success') {
                    const bankListString: string[] = checkSumString[2].split('=');
                    const bankList: string[] = bankListString[1].split('#');

                    let navigationExtras: NavigationExtras = {
                      queryParams: {
                        param: bankList,
                        txnId: txnId[1],
                        orderNo: orderNo,
                        cidNo: this.remitterCid,
                        policyNo: this.policyNo,
                        amount: this.amountToPay,
                        type: 'mcp'
                      }
                    };
                    this.router.navigate(['/dashboard/payment'], navigationExtras);
                    this.hideLoader();
                  } else {
                    console.log("error in ar request")
                    throw new Error('AR Request failed');
                  }
                },
                (error: any) => {
                  this.handleError(error);
                }
              );
          } else {
            throw new Error('Payment failed');
          }
        },
        (error: any) => {
          console.log(error)
          this.handleError(error);
        }
      );
  }

    private handleError(error: any) {
    this.status = 'Error';
    this.message = 'Problem occurred while processing payment. Please check your internet connection and try again';
    this.css = 'alert-error';
    this.presentAlert();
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

  async confirmationAlert() {
    const alert = await this.alertCtrl.create({
    header: 'Payment Confirmation',
    message: 'Total Amount Payable is Nu. '+this.amountToPay+' for policy number: '+this.policyNo,
    cssClass: 'alert-success',
    buttons: [
      {
        text: 'OK',
        handler: () => {
          this.processPayment();
        }
      },
      {
        text: 'Cancel'
      }
    ],
    backdropDismiss: false
  });
    await alert.present();
  }

  complete(){
    sessionStorage.setItem('cidNo', this.cidNo);
    this.router.navigate(['/dashboard/']);
  }
}
