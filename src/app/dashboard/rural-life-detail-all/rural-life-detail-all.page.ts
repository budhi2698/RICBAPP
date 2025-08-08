import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, ModalController, NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';
import { RuralLifeMembersPage } from '../rural-life-members/rural-life-members.page';

@Component({
  selector: 'app-rural-life-detail-all',
  templateUrl: './rural-life-detail-all.page.html',
  styleUrls: ['./rural-life-detail-all.page.scss'],
})
export class RuralLifeDetailAllPage implements OnInit {
  datePipe: DatePipe = new DatePipe('en-US');
  status: string;
  message: string;
  css: string;
  loading: any;

  paymentType: string;
  remitterCid: string;

  policys: any;
  paymentOption = false;
  payButton = false;
  statusMessage = false;
  amtToPay = false;
  departmentCode: number=4;
  amountToPay: number;

  cidNo: string;
  customerName: string;
  policyNo: string;
  finalBankList: any[] = [];
  year:any;
  HoHCID:any;
  remCID:any;
  uwYear : any = (new Date()).getFullYear() + 1;
  currentDate:any = new Date();
  currentYear : any = (new Date()).getFullYear();
  serialNo: any;

  emptyFlag = false;

  isModalOpen = false;
  transformDate:any;

  setOpen(isOpen: boolean) {
    this.isModalOpen = isOpen;
  }

  constructor(  private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private popoverController: PopoverController,
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService,
    public modalController: ModalController) { }


  ngOnInit() {
    this.route.queryParams.subscribe((params:any) => {
    this.policyNo = params.param;
    this.remitterCid = params.remitterCid;
    this.paymentType = params.payType;
    this.cidNo = params.cidNo;

    this.transformDate = this.datePipe.transform(this.currentDate, 'dd/MM/yyyy');
    console.log(this.transformDate);
  });
    this.getRuralLifeDetails();
  }

  getRuralLifeDetails(){
    this.presentLoading();
    this.paymentOption = true;
    console.log('cidNo',this.cidNo);
    console.log('uw Year',this.uwYear);
    this.dataService.getRuralDtl(this.cidNo,this.uwYear).subscribe((res:any) => {
      const response = res;
      this.policys = res;
      this.hideLoader();
      console.log(response);

      if(this.policys.length > 0){
        this.HoHCID = response[0].HOH_CID;
        this.customerName = response[0].HOH;
        this.policyNo = response[0].PERMANENT_HOUSE_NO;
        this.serialNo = response[0].SERIAL_NO;

        console.log('HOH Name',this.customerName);
        console.log('HOH CID',this.HoHCID);
        console.log('Remitter CID',this.cidNo);

          this.payButton = true;
          this.statusMessage = false;
          this.departmentCode = 4;
          this.amountToPay = response[0].TOTALPREMIUM;
          // this.amountToPay = 1;
          this.amtToPay = true;


            }
    }),(() => {
      this.status = 'Error';
      this.message = 'Problem occured while fetching data. Please check your internet connection and try again';
      this.css = 'alert-error';
      this.presentAlert();
      this.hideLoader();
    });
  }
  checkpaidstatus(){
    this.presentLoading();
    this.dataService.checkRuralLifePayment(this.serialNo).subscribe((res:any) => {
      console.log(res);
      const response = res;
      console.log(response);
      this.policys = res;
      // this.year=response[0].UNDERWRITING_YEAR;
      console.log(this.uwYear);


      if(this.policys.length > 0){
        this.year=this.uwYear;
        this.confirmationAlertc();
      }else{
        sessionStorage.setItem('cidNo', this.policyNo);
        this.confirmPayment();
      }
      this.hideLoader();
    }),(error => {
      console.error(error);
      this.status = 'Error';
      this.message = 'Problem occured while fetching data. Please check your internet connection and try again';
      this.css = 'alert-error';
      this.presentAlert();
      this.hideLoader();
    });
}
  confirmPayment(){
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
                        type: 'rurallife'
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

  presentLoading() {
    this.loading = this.loadingCtrl.create({
      message: 'Please wait, loading details',
      spinner: 'bubbles'
    }).then((res) => {
      res.present();
      res.onDidDismiss().then((dis) => {});
    });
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
  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }
  async confirmationAlert() {
    const alert = await this.alertCtrl.create({
    header: 'Payment Confirmation',
    message: 'Total Amount Payable is Nu. '+this.amountToPay+' for House number: '+this.policyNo,
    cssClass: 'alert-success',
    buttons: [
      {
        text: 'OK',
        handler: () => {
          this.processPayment();
        }
      },
      {
        text: 'Cancel',
        handler: () => {
          this.complete();
        }
      }
    ],
    backdropDismiss: false
  });
    await alert.present();
  }
  async confirmationAlertc() {
    const alert = await this.alertCtrl.create({
    header: 'ALERT!',
    message: 'Rural Life Insurance premium against house no. '+this.policyNo+' for the year ' +this.year+' is already paid. ',
    cssClass: 'alert-warning',
    buttons: [
      {
        text: 'OK',
        handler: () => {
          this.complete();
        }
      },

    ],
    backdropDismiss: false
  });
    await alert.present();
  }
  complete(){
    sessionStorage.setItem('cidNo', this.cidNo);
    this.router.navigate(['/dashboard/']);
  }
  back() {
    //this.navCtrl.navigateForward('/dashboard');
    let navigationExtras: NavigationExtras = {
      queryParams: {

        cid: this.cidNo,
      }
    };
    this.router.navigate(['/dashboard/'], navigationExtras);
  }
  async openModal(cid) {
    const modal = await this.modalController.create({
      component: RuralLifeMembersPage,
      componentProps: {
        "cidNo": cid,
        "uwYear":this.uwYear
        // "paramTitle": "Test Title"
      }
    });
    return await modal.present();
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
}
