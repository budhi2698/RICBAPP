import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { DataService } from 'src/app/core/data.service';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common'
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-overseas-travel-choose-plan',
  templateUrl: './overseas-travel-choose-plan.page.html',
  styleUrls: ['./overseas-travel-choose-plan.page.scss'],
})
export class OverseasTravelChoosePlanPage implements OnInit {
  loading: any;
  status: string;
  message: string;
  css: string;

  param: string;

  policyNumbers: [];

  cidNo: string;

  dob:any;
  countries: [] = [];
  traveldate:any;
  returndate:any;
  country:any;
  emptyFlag = false;
  policys:any;
  data:any;
  birthdate:any;
  latest_date:any;
  now:any;
  desc:any;
  premium:number;
  suminsured:any;
  remitterCid:any;
  departmentCode = '5';
  customerName:any;
  code:any;
  DOB:any;
  srlno:any;

  constructor( private route: ActivatedRoute,
    private popoverController: PopoverController,
    private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private router: Router,
    private http: HttpClient,
    public datepipe: DatePipe,
    private dataService: DataService) { }

  ngOnInit() {
    this.customerName = localStorage.getItem('name');
    this.route.queryParams.subscribe((params:any) => {
      this.code = params.code;
      this.desc = params.desc;
      this.premium = params.premium;
      // this.premium = 1;
      this.suminsured = params.suminsured;
      this.cidNo = params.cid;
      this.remitterCid = params.remitterCid;
      this.customerName = params.customerName;
      this.DOB = params.DOB;
      this.srlno=params.srlno;
    });
    console.log(this.desc);
    console.log(this.code);
    console.log(this.premium);
    console.log(this.suminsured);
    console.log(this.cidNo);
    console.log('remitter',this.remitterCid);
    console.log(this.customerName);
  }


  confirmPayment(){
    if(this.premium === 0 || this.premium < 0){
      this.status = 'Warning';
      this.message = 'Invalid amount, please try again with a valid amount';
      this.css = 'alert-warning';
      this.presentAlert();
    } else {
      this.confirmationAlert();
    }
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
      message: 'Total Amount Payable is Nu. '+this.premium+' for Plan: '+this.desc,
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

  processPayment(){
    this.presentLoading();
    const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);
    this.dataService.postPayment(this.cidNo, this.customerName, this.departmentCode, this.srlno, this.premium, orderNo, this.remitterCid).subscribe((res:any) => {
      const response = JSON.parse(res.data);
      if(response[0].status === '1'){
        this.retrySendARRequest().then((response:any) => {
          console.log(response);
          const finalCheckSum = response.data.toString();
          const checkSumString = finalCheckSum.split('&');
          const txnId = checkSumString[0].split('=');
          const status = checkSumString[1].split('=');
          if(status[1] === 'Success'){
            const bankListString: string[] = checkSumString[2].split('=');
            const bankList: string[] = bankListString[1].split('#');

            let navigationExtras: NavigationExtras = {
              queryParams: {
                param: bankList,
                txnId: txnId[1],
                orderNo: orderNo,
                cidNo: this.remitterCid,
                policyNo: this.srlno,
                amount: this.premium,
                type: 'otip'
              }
            };
            this.router.navigate(['/dashboard/payment'], navigationExtras);
            this.hideLoader();
          }else{
            this.status = 'Error';
            this.message = 'Problem with the RMA Payment Gateway. Please try again later.';
            this.css = 'alert-error';
            this.presentAlert();
            this.hideLoader();
            }
        }).catch(error => {
          this.status = 'Error';
          this.message = 'Problem occured while processing payment. Please try again later';
          this.css = 'alert-error';
          this.presentAlert();
          this.hideLoader();
        });
      }
    }),(error => {
      this.status = 'Error';
      this.message = 'Unable to update in the RICBL System. Please contact our toll-free number 1818.';
      this.css = 'alert-error';
      this.presentAlert();
      this.hideLoader();
    });
  }

  async retrySendARRequest(retries = 5): Promise<Observable<Object>> {
  // Handle edge case
  if (retries <= 0) {
    throw new Error('Retries must be greater than 0');
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await this.dataService.sendARRequest(this.premium);
      return response;
    } catch (error) {
      console.error(`Attempt ${attempt} failed.`);
      if (attempt === retries) {
        throw error; // This will exit the function
      }

      // Exponential backoff with a cap to prevent extremely long waits
      const delay = Math.min(1000 * Math.pow(2, attempt), 30000); // Capping the delay at 30 seconds
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // This line should never be reached, but TypeScript requires it
  throw new Error('All retry attempts failed');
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

  back() {
    //this.navCtrl.navigateForward('/dashboard');
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: this.policyNumbers,
        cid: this.cidNo,
      }
    };
    this.router.navigate(['/dashboard/general-insurance-type'], navigationExtras);
  }

   async openPopover(ev: any) {
        const popover = await this.popoverController.create({
          component: PopoverPage,
          event: ev,
          translucent: true,
          mode: 'ios',
          showBackdrop: false,
        });
        return await popover.present();
      }
}
