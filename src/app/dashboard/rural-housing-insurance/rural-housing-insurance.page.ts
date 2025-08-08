import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import {
  AlertController,
  LoadingController,
  PopoverController,
} from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-rural-housing-insurance',
  templateUrl: './rural-housing-insurance.page.html',
  styleUrls: ['./rural-housing-insurance.page.scss'],
})
export class RuralHousingInsurancePage implements OnInit {
  @ViewChild('f') form!: NgForm;
  ruralHousingCIDRegistered!: boolean;
  CIDSearchBoxToggle: boolean = false;
  RuralHouseDetails: any;
  amountToPay: number = 1;
  status: string;
  message: string;
  css: string;
  departmentCode = 13;
  policyNo: string;
  remitterCid: string;
  otherRHICID: string;
  loading: any;
  cid: any;
  totalInsuredShare = 0;
  constructor(
    private popoverController: PopoverController,
    private alertController: AlertController,
    private alertCtrl: AlertController,
    private router: Router,
    private loadingCtrl: LoadingController,
    private dataService: DataService,
    private route: ActivatedRoute
  ) {}
  private updateTotal(): void {
    // 👈 reuse everywhere
    this.totalInsuredShare = (this.RuralHouseDetails ?? []).reduce(
      (sum: number, item: any) => sum + Number(item?.INSUREDS_SHARE || 0),
      0
    );

    // if you later charge the user, reuse the same value:
    // this.amountToPay = this.totalInsuredShare;
    this.amountToPay = 1;
  }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.cid = params['cid'];
    });
    console.log(this.cid);
    this.policyNo = Math.random().toString(36).substr(2, 9).toUpperCase();
    console.log('Generated Policy No:', this.policyNo);
  }
  //popOver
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

  SearchRuralHousingCIDRegistered() {
    this.presentLoading();
    // const licenseNo = "123456"
    // console.log(this.form.value)
    this.dataService.getRuralHousingDetails(this.otherRHICID).subscribe(
      (response: any[]) => {
        console.log('details', response);
        this.dismissLoading();
        this.RuralHouseDetails = response;
        localStorage.setItem('RHIDATA', JSON.stringify(this.RuralHouseDetails));
        if (response.length === 0) {
          this.presentAlert();
        } else {
          this.ruralHousingCIDRegistered = true;
          this.updateTotal();
        }
      },
      (Error) => {
        this.dismissLoading();
        this.presentAlert();
      }
    );
  }
  total: any;
  selfPayment() {
    this.presentLoading();
    console.log('self');
    this.CIDSearchBoxToggle = false;
    this.dataService.getRuralHousingDetails(this.cid).subscribe(
      (response: any[]) => {
        console.log('details', response);
        if (response.length === 0) {
          this.dismissLoading();
          this.presentAlert();
        } else {
          this.dismissLoading();
          this.RuralHouseDetails = response;

          for (let i = 1; i > this.RuralHouseDetails.length; i++) {
            this.total +=
              this.RuralHouseDetails.INSUREDS_SHARE[i] +
              this.RuralHouseDetails.INSUREDS_SHARE[i];
            console.log(this.total);
            this.updateTotal();
          }
        }
      },
      (Error) => {
        this.dismissLoading();
        this.presentAlert();
        console.log('empty');
      }
    );
  }
  othersPayment() {
    if (this.CIDSearchBoxToggle === false) {
      this.ruralHousingCIDRegistered = false;
      this.CIDSearchBoxToggle = true;
    } else {
      this.ruralHousingCIDRegistered = false;
      this.CIDSearchBoxToggle = true;
    }
  }
  async presentAlert() {
    const alert = await this.alertController.create({
      header: 'Alert',
      subHeader: 'https:RICB.bt',
      message:
        'You are not registered with us. please click to above link to register',
      buttons: ['OK'],
    });

    await alert.present();
  }

  //for payment
  confirmPayment() {
    if (this.amountToPay === 0 || this.amountToPay < 0) {
      this.status = 'Warning';
      this.message = 'Invalid amount, please try again with a valid amount';
      this.css = 'alert-warning';
      this.presentAlert();
    } else {
      this.confirmationAlert();
    }
  }

  //confirmationAlert
  async confirmationAlert() {
    const alert = await this.alertCtrl.create({
      header: 'Payment Confirmation',
      message:
        'Total Amount Payable is Nu. ' +
        this.amountToPay +
        ' for policy number: ' +
        this.policyNo,
      cssClass: 'alert-success',
      buttons: [
        {
          text: 'OK',
          handler: () => {
            this.processPayment();
          },
        },
        {
          text: 'Cancel',
        },
      ],
      backdropDismiss: false,
    });
    await alert.present();
  }

  //processPayment
  processPayment() {
    console.log('hitting the process payment');
    // this.presentLoading();
    const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);
    const cid = localStorage.getItem('cid');

    this.dataService.sendARRequest(this.amountToPay).subscribe(
      (response: any) => {
        const finalCheckSum = response[0].arresponse.toString();
        const checkSumString = finalCheckSum.split('&');
        console.log(response[0].arresponse);
        const txnId = checkSumString[0].split('=');
        const status = checkSumString[1].split('=');
        this.remitterCid = localStorage.getItem('cid');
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
              type: 'RHI',
            },
          };
          this.router.navigate(['/dashboard/payment'], navigationExtras);
          this.hideLoader();
        } else {
          console.log('error in ar request');
          throw new Error('AR Request failed');
        }
      },
      (error: any) => {
        this.handleError(error);
      }
    );

    // this.dataService
    //   .postPayment(
    //     this.cid,
    //     'amitsharma',
    //     this.departmentCode,
    //     this.policyNo,
    //     this.amountToPay,
    //     orderNo,
    //     '123'
    //   )
    //   .subscribe(
    //     (Response: any) => {
    //       const response = Response;
    //       console.log(JSON.stringify(response.status) + 'response');
    //       if (response.status === 1) {
    //         // this.dataService.sendARRequest(this.amountToPay)
    //         console.log('htting second');
    //         this.dataService.sendARRequest(this.amountToPay).subscribe(
    //           (response: any) => {
    //             const finalCheckSum = response[0].arresponse.toString();
    //             const checkSumString = finalCheckSum.split('&');
    //             console.log(response[0].arresponse);
    //             const txnId = checkSumString[0].split('=');
    //             const status = checkSumString[1].split('=');
    //             if (status[1] === 'Success') {
    //               const bankListString: string[] = checkSumString[2].split('=');
    //               const bankList: string[] = bankListString[1].split('#');

    //               let navigationExtras: NavigationExtras = {
    //                 queryParams: {
    //                   param: bankList,
    //                   txnId: txnId[1],
    //                   orderNo: orderNo,
    //                   cidNo: this.remitterCid,
    //                   policyNo: this.policyNo,
    //                   amount: this.amountToPay,
    //                   type: 'life',
    //                 },
    //               };
    //               this.router.navigate(
    //                 ['/dashboard/payment'],
    //                 navigationExtras
    //               );
    //               this.hideLoader();
    //             } else {
    //               console.log('error in ar request');
    //               throw new Error('AR Request failed');
    //             }
    //           },
    //           (error: any) => {
    //             this.handleError(error);
    //           }
    //         );
    //       } else {
    //         throw new Error('Payment failed');
    //       }
    //     },
    //     (error: any) => {
    //       console.log(error);
    //       this.handleError(error);
    //     }
    //   );
  }

  //hideLoader
  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }

  presentLoading() {
    this.loading = this.loadingCtrl
      .create({
        message: 'Please wait, loading details',
        spinner: 'bubbles',
      })
      .then((res) => {
        res.present();
        res.onDidDismiss().then((dis) => {});
      });
  }
  dismissLoading() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }
  //handelError
  private handleError(error: any) {
    this.status = 'Error';
    this.message =
      'Problem occurred while processing payment. Please check your internet connection and try again';
    this.css = 'alert-error';
    this.presentAlert();
  }
}
