import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-credit-detail',
  templateUrl: './credit-detail.page.html',
  styleUrls: ['./credit-detail.page.scss'],
})
export class CreditDetailPage implements OnInit {
  status: string;
  message: string;
  css: string;
  loading: any;

  accountNo: string;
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
  policyNo: string;
  finalBankList: any[] = [];
  userArray:any[] = [];

  emptyFlag = false;

  constructor(
    private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private popoverController: PopoverController,
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService,
    private http: HttpClient,

  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.accountNo = params['param'];
      this.remitterCid = params['remitterCid'];
      this.paymentType = params['payType'];
    });
    console.log('remitter',this.remitterCid, 'account', this.accountNo);
    this.getCreditInvestmentDetails();
  }
//   getCreditInvestmentDetails(){

// this.presentLoading();
// // this.http.get('https://apps.ricb.bt/MyRICBapi/credit.php?cid=' + this.accountNo).pipe(map(data => {}))
// //   .subscribe(result => {
// //     console.log(result);
// //   });
// this.http.get('https://apps.ricb.bt/MyRICBapi/credit.php?cid=' + this.accountNo, {}).subscribe( data => {

//   console.log(data); // data received by server

//   let results = JSON.parse(data['_body']).results

// })
//   }



getCreditInvestmentDetails(){
  this.presentLoading();
  this.paymentOption = true;
  this.dataService.getCreditInvestmentDetails(this.accountNo).subscribe((res:any) => {
    const response = res;
    this.policys = res;
    this.hideLoader();

    console.log(response);

    if(this.policys.length > 0){
      this.cidNo = response[0].CID;
      this.customerName = response[0].NAME;
      this.policyNo = response[0].NUMBER;

      if(response[0].LOAN_STATUS === 'A'){
        this.payButton = true;
        this.statusMessage = false;
      } else {
        this.payButton = false;
        this.statusMessage = true;
      }

      if(this.paymentType === 'credit' || this.paymentType === 'others'){
        this.departmentCode = 1;
      }

      this.amtToPay = true;
    } else {
      this.emptyFlag = true;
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
                        type: 'credit'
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

  back() {
    //this.navCtrl.navigateForward('/dashboard');
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: this.accountNo,
        cid: this.remitterCid,
        type: 'credit'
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
    message: 'Total Amount Payable is Nu. '+this.amountToPay+' for account number: '+this.accountNo,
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

  private handleError(error: any) {
    this.status = 'Error';
    this.message = 'Problem occurred while processing payment. Please check your internet connection and try again';
    this.css = 'alert-error';
    this.presentAlert();
  }
}
