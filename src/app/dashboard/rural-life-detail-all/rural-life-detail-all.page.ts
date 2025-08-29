import { DatePipe } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ModalController, NavController, PopoverController,ToastController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';
import { RuralLifeMembersPage } from '../rural-life-members/rural-life-members.page';
import { REPORT_URL } from 'src/app/app.constants';
import { PDFGenerator } from '@ionic-native/pdf-generator/ngx';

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
  premium_res: any;
  paymentOption = false;
  payButton = false;
  statusMessage = false;
  amtToPay = false;
  departmentCode: number=4;
  amountToPay: number;
  rli_seq: number;

  cidNo: string;
  customerName: string;
  policyNo: string;
  finalBankList: any[] = [];
  year:any;
  HoHCID:any;
  remCID:any;
  uwYear: any;
  currentDate:any = new Date();
  currentYear : any = (new Date()).getFullYear();
  serialNo: any;
  policySerial: any;

  emptyFlag = false;

  isModalOpen = false;
  transformDate:any;
  rliForm: FormGroup;
  contactPersonName: any;
  contactPersonCID: any;
  contactNo: any;
  isSubmitted: boolean = false;
  loggedInName: any;
  loggedInMobile: any;

    householdNumber: any;
    noOfEligibleMembers: any;
    rliPrem: number;
    paidStatus: boolean;
    customerData: any = null;
    subsidy_ind:any;
    private apiUrl = 'http://localhost:8080/api/rli-policies';


  setOpen(isOpen: boolean) {
    this.isModalOpen = isOpen;
  }

  constructor(  private navCtrl: NavController,
    private loadingController: LoadingController,
    private http: HttpClient,
    private alertController: AlertController,
    private popoverController: PopoverController,
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService,
    private formBuilder: FormBuilder,
    private toastController: ToastController,
    public modalController: ModalController) { }


  ngOnInit() {
  this.route.queryParams.subscribe((params: any) => {
    this.policyNo = params.param;
    this.remitterCid = params.remitterCid;
    this.paymentType = params.payType;
    this.cidNo = params.cidNo;
    this.loggedInName = params.loggedInName;
    this.loggedInMobile = params.loggedInMobile;

    this.contactPersonName =  localStorage.getItem('name');
    this.contactNo = localStorage.getItem('mobile');
    console.log('All params:', params);
    console.log('paymentType:', this.paymentType);
    console.log('paymentType type:', typeof this.paymentType);
    console.log('Is RuralSelf?', this.paymentType === 'RuralSelf');
    console.log('loggedInName:', this.loggedInName);
    console.log('loggedInMobile:', this.loggedInMobile);

    this.transformDate = this.datePipe.transform(this.currentDate, 'dd/MM/yyyy');
  });

  this.getRuralLifeDetails();
  this.checkPaymentReturn();
}
  getRuralLifeDetails(){
    this.presentLoading();
    this.paymentOption = true;
    console.log('cidNo',this.cidNo);
    this.dataService.getRuralDtl(this.cidNo).subscribe((res: any) => {
      this.hideLoader();
      console.log(res);

      const details = res?.eligibleMemberCountDetails?.eligibleMemberCountDetail;

      if (details && details.length > 0) {
        const firstDetail = details[0];
        this.householdNumber = firstDetail.Household_number;
        this.noOfEligibleMembers = firstDetail.No_of_eligible_members;

        this.dataService.getPaidStatus(this.householdNumber).subscribe((res: any) => {
          this.hideLoader();
          const response = res;

         if (res && res.length > 0) {
            const response = res[0];
            this.status = response.STATUS_CODE;
            this.policySerial = response.SERIAL_NO;

            if (this.status === 'D') {
              this.paidStatus = true;
              this.payButton = false;
            } else if (this.status === 'A') {
              this.paidStatus = false;
              this.payButton = false;
              this.status = 'Info';
              this.message = 'Payment has already been initiated by a walk-in client.';
              this.css = 'alert-warning';
               this.presentAlert();
              this.back();
            } else {
              this.paidStatus = false;
              this.payButton = true;
            }
          } else {
            this.paidStatus = false;
            this.payButton = true;
          }
        }),(() => {
          this.status = 'Error';
          this.message = 'Problem occured while fetching data from RICB';
          this.css = 'alert-error';
          this.presentAlert();
          this.hideLoader();
        });

        this.dataService.getRLIPrem().subscribe((res: any) => {
          this.hideLoader();
          const response = res;
          const currentYear = new Date().getFullYear();
          this.rliPrem = response[0].PREMIUM;
          if(this.rliPrem === 87){
            this.subsidy_ind = 'Y';
            this.uwYear = currentYear + 1;
          }else{
            this.subsidy_ind = 'N';
            this.uwYear = currentYear;
          }
          console.log('subsidy index',this.subsidy_ind);
          console.log('uwYear',this.uwYear);
          console.log('policyNo',this.policyNo);

          this.amountToPay = this.rliPrem * this.noOfEligibleMembers;
          console.log(this.amountToPay)
        }),(() => {
          this.status = 'Error';
          this.message = 'Problem occured while fetching data from RICB';
          this.css = 'alert-error';
          this.presentAlert();
          this.hideLoader();
        });
      }
    }),(() => {
      this.status = 'Error';
      this.message = 'Problem occured while fetching household data from DCRC';
      this.css = 'alert-error';
      this.presentAlert();
      this.hideLoader();
    });
    this.hideLoader();
  }

    validateData(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.contactPersonName) {
      errors.push('Please enter contact person name');
    }
    if (!this.contactNo) {
        errors.push('Please enter contact person mobile no');
    } else if (!/^\d{8}$/.test(this.contactNo)) {
        errors.push('Mobile number must be 8 digits');
    }
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  private pendingPolicyData: any = null;

  async confirmPayment(){
    const validation = this.validateData();
    if (!validation.isValid) {
      console.error('Validation errors:', validation.errors);
      this.presentToast('Please complete all required fields: ' + validation.errors.join(', '));
      return;
    }
    this.pendingPolicyData = this.createPolicyData();

    const alert = await this.alertController.create({
        header: 'Confirm Payment',
        message: `Are you sure you want to proceed with payment?<br><br><strong>Total Premium:</strong> Nu. ${this.amountToPay}<br><strong>Household No :</strong> ${this.householdNumber}`,
        cssClass: 'alert-success',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Proceed to Payment',
            handler: () => {
              this.initiatePayment();
            }
          }
        ]
      });
      await alert.present();

  }

   async initiatePayment() {
    const loading = await this.loadingController.create({
      message: 'Initiating payment...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);

      // Call sendARRequest to get bank list (no need to register payment yet)
      const arResponse = await this.http.get<any>(
        `http://localhost:8080/paymentrequest?messagetype=AR&amount=1&email=feedback@ricb.bt`
      ).toPromise();

      await loading.dismiss();

      const finalCheckSum = arResponse[0].arresponse.toString();
      const checkSumString = finalCheckSum.split('&');
      const txnId = checkSumString[0].split('=');
      const status = checkSumString[1].split('=');

      if (status[1] === 'Success') {
        const bankListString: string[] = checkSumString[2].split('=');
        const bankList: string[] = bankListString[1].split('#');

        // Navigate to payment page with parameters
        this.navigateToPaymentPage(bankList, txnId[1], orderNo);
      } else {
        throw new Error('AR Request failed');
      }

    } catch (error: any) {
      await loading.dismiss();
      console.error('Error initiating payment:', error);

      let errorMessage = 'Failed to initiate payment. Please try again.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      await this.presentErrorAlert(errorMessage);
    }
  }

  private navigateToPaymentPage(bankList: string[], transactionId: string, orderNo: number) {
    // Store policy data in session storage for retrieval after payment
    sessionStorage.setItem('pendingRLIPolicy', JSON.stringify(this.pendingPolicyData));
    if (this.paymentType === 'RuralSelf') {
      this.remCID = this.cidNo;
    } else {
      this.remCID = this.remitterCid;
    }

    console.log('custCID',this.cidNo);
    console.log('remCID',this.remCID);
    // Use Angular Router with NavigationExtras (same as life insurance)
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: bankList,
        txnId: transactionId,
        orderNo: orderNo,
        cidNo: this.cidNo,
        policyNo: this.pendingPolicyData.id,
        remitterCid: this.remCID,
        // amount: this.premiumDetails.total,
        amount: 1,
        type: 'rurallife'
      }
    };

    this.router.navigate(['/dashboard/payment'], navigationExtras);
  }

   private checkPaymentReturn() {
    // Check URL parameters for payment success
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const serialNo = urlParams.get('serialNo');
    const transactionId = urlParams.get('transactionId');

    if (success === 'true' && serialNo && transactionId) {
      // Show success message and trigger report display
      setTimeout(() => {
        this.presentSuccessAlert({
          success: true,
          message: 'Policy created successfully after payment',
          serialNo: parseInt(serialNo),
          transactionId: transactionId
        });
      }, 1000);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  async presentSuccessAlert(response: any) {
    const alert = await this.alertController.create({
      header: 'Success!',
      message: `RLI Policy created successfully!`,
      buttons: [
        {
          text: 'View & Download Report',
          handler: () => {
            this.viewAndDownloadReport(response.serialNo);
          }
        },        {
          text: 'Close',
          handler: () => {
            this.complete();
          }
        }
      ]
    });
    await alert.present();
  }
  async viewAndDownloadReport(serialNo: number) {
    const loading = await this.loadingController.create({
      message: 'Loading report...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const reportUrl = `https://apps.ricb.bt/san/report/rli_cert_online.php?polNo=${serialNo}`;

      await loading.dismiss();

      // Display the report in a modal with iframe
      await this.displayReportModal(reportUrl, serialNo);

    } catch (error) {
      await loading.dismiss();
      console.error('Error loading report:', error);
      await this.presentErrorAlert('Failed to load report. Please try again later.');
    }
  }

  // DISPLAY REPORT MODAL
  async displayReportModal(reportUrl: string, serialNo: number) {
    const alert = await this.alertController.create({
      header: 'Policy Report',
      message: `
        <div style="height: 400px; overflow-y: auto;">
          <iframe src="${reportUrl}" style="width: 100%; height: 100%; border: none;"
                  onload="this.style.opacity='1';"
                  onerror="this.innerHTML='<p style=\\"text-align: center; padding: 20px;\\">Unable to load report. Please try downloading instead.</p>'"></iframe>
        </div>
      `,
      buttons: [
        {
          text: 'Download PDF',
          handler: () => {
            this.downloadReport(reportUrl, serialNo);
          }
        },
        {
          text: 'Open in Browser',
          handler: () => {
            this.openInBrowser(reportUrl);
          }
        },
        {
          text: 'Close',
          handler: () => {
            this.complete();
          }
        }
      ],
      cssClass: 'report-modal'
    });
    await alert.present();

    // Auto-download after a short delay to allow user to see the report first
    setTimeout(() => {
      this.downloadReport(reportUrl, serialNo);
    }, 3000);
  }


  // DOWNLOAD REPORT
  async downloadReport(reportUrl: string, serialNo: number) {
    try {
      if ((window as any).cordova) {
        // Use InAppBrowser for mobile
        (window as any).cordova.InAppBrowser.open(
          reportUrl,
          '_system',
          'location=yes,clearcache=yes,clearsessioncache=yes'
        );
      } else {
        // For web, create a download link
        const link = document.createElement('a');
        link.href = reportUrl;
        link.download = `policy_report_${serialNo}.pdf`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      const toast = await this.toastController.create({
        message: 'Report download initiated',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();
      setTimeout(() => {
        this.complete();
      }, 1500);

    } catch (error) {
      console.error('Error downloading report:', error);
      await this.presentToast('Failed to download report. Opening in browser instead.');
      this.openInBrowser(reportUrl);
    }
  }
  async openInBrowser(reportUrl: string) {
    try {
      if ((window as any).cordova) {
        (window as any).cordova.InAppBrowser.open(
          reportUrl,
          '_system',
          'location=yes,clearcache=yes,clearsessioncache=yes'
        );
      } else {
        window.open(reportUrl, '_blank', 'noopener,noreferrer');
      }

      const toast = await this.toastController.create({
        message: 'Report opened in browser',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

      setTimeout(() => {
        this.complete();
      }, 1500);

    } catch (error) {
      console.error('Error opening report in browser:', error);
      await this.presentToast('Failed to open report. Please copy the URL manually.');
    }
  }
    async presentErrorAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }
  createPolicyData(){
    const currentYear = new Date().getFullYear();

    // Generate unique IDs (you might want to implement better ID generation)
    const transactionId = 'TXN' + Date.now();
    const requestId = 'REQ' + Date.now();

    return {
      // Required fields for the API
      id: `POL${Date.now()}`, // Generate unique policy ID
      requestId: requestId,
      transactionId: transactionId,
      transactionDate: this.formatToDDMMYYYY(new Date().toISOString()),
      remitterName: this.loggedInName,
      remitterBank: 'CUSTOMER_BANK', // You might need to add this field to your form
      remitterMobileNo: this.loggedInMobile,
      transactionStatus: 'SUCCESS',
      dataSource: 'MyRICB',
      updatedDate: new Date().toISOString(),
      remarks: 'Policy created via mobile application',
      remmiterAccountNo: 'ACC' + Date.now(), // You might need to add this field

      // Policy specific fields
      underwritingYear: this.uwYear,
      householdNo: this.householdNumber,
      customerCid: this.cidNo,
      subsidyInd: this.subsidy_ind,

      // Premium amounts
      totalPremiumAmount: this.amountToPay,
      noOfEligibleMembers: this.noOfEligibleMembers,
      contactPersonName: this.contactPersonName,
      contactPersonNo: this.contactNo,

    };
  }
 async savePolicy(paymentData?: any) {
    const loading = await this.loadingController.create({
      message: 'Creating policy...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      let policyData;

      if (paymentData) {
        // Use payment data if provided (from successful payment)
        policyData = this.createPolicyDataWithPayment(paymentData);
      } else {
        // Fallback to old method (for backward compatibility)
        policyData = this.createPolicyData();
      }

      console.log('Sending policy data:', policyData);

      const response = await this.http.post<any>(this.apiUrl, policyData).toPromise();

      await loading.dismiss();

      if (response.success) {
        await this.presentSuccessAlert(response);
      } else {
        await this.presentErrorAlert(response.message || 'Failed to create policy');
      }

    } catch (error: any) {
      await loading.dismiss();
      console.error('Error saving policy:', error);

      let errorMessage = 'Failed to create policy. Please try again.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      await this.presentErrorAlert(errorMessage);
    }
  }

  // NEW METHOD: Create policy data with actual payment information
  createPolicyDataWithPayment(paymentData: any): any {
    const currentYear = new Date().getFullYear();

    return {
      // Required fields for the API with actual payment data
      id: this.pendingPolicyData?.id || `POL${Date.now()}`,
      requestId: paymentData.requestId || `REQ${Date.now()}`,
      transactionId: paymentData.transactionId,
      transactionDate: this.formatToDDMMYYYY(paymentData.transactionDate),
      remitterName: paymentData.remitterName,
      remitterBank: paymentData.remitterBank,
      remitterMobileNo: paymentData.remitterMobileNo,
      transactionStatus: paymentData.transactionStatus,
      dataSource: paymentData.dataSource || 'MyRICB',
      updatedDate: new Date().toISOString(),
      remarks: 'Policy created via mobile application after successful paymentssssssssssssssss',
      remmiterAccountNo: paymentData.remitterAccountNo,

      // Policy specific fields
      underwritingYear: this.uwYear,
      householdNo: this.householdNumber,
      customerCid: this.cidNo,
      householdno: this.householdNumber,
      subsidyInd: this.subsidy_ind,

      // Premium amounts
      totalPremiumAmount: this.amountToPay,
      noOfEligibleMembers: this.noOfEligibleMembers,
      contactPersonName: this.contactPersonName,
      contactPersonNo: this.contactNo,

    };
  }
  formatToDDMMYYYY(dateString: string): string {
  console.log('formatToDDMMYYYY input:', dateString);

  let date: Date;

  // If it's already in dd/MM/yyyy format, return as is
  if (dateString && dateString.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
    console.log('Already in dd/MM/yyyy format, returning:', dateString);
    return dateString;
  }

  // If it's in ISO format (contains T), parse it
  if (dateString && dateString.includes('T')) {
    date = new Date(dateString);
    console.log('Parsed ISO format');
  }
  // If it's in YYYY/MM/DD format, convert
  else if (dateString && dateString.includes('/')) {
    const parts = dateString.split('/');
    if (parts.length === 3) {
      // Create date from YYYY/MM/DD format
      date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      console.log('Parsed YYYY/MM/DD format');
    } else {
      date = new Date();
    }
  }
  // If it's in YYYY-MM-DD format, convert
  else if (dateString && dateString.includes('-') && dateString.length === 10) {
    date = new Date(dateString);
    console.log('Parsed YYYY-MM-DD format');
  }
  // Fallback to current date
  else {
    date = new Date();
    console.log('Unrecognized format, using current date');
  }

  // Format to dd/MM/yyyy
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // +1 because months are 0-indexed
  const year = date.getFullYear().toString();

  const formattedDate = `${day}/${month}/${year}`;
  console.log('Final formatted date:', formattedDate);
  return formattedDate;
}


  private handleError(error: any) {
    this.status = 'Error';
    this.message = 'Problem occurred while processing payment. Please check your internet connection and try again';
    this.css = 'alert-error';
    this.presentAlert();
  }

  presentLoading() {
    this.loading = this.loadingController.create({
      message: 'Please wait, loading details',
      spinner: 'bubbles'
    }).then((res) => {
      res.present();
      res.onDidDismiss().then((dis) => {});
    });
  }
  async presentAlert() {
    const alert = await this.alertController.create({
    header: this.status.toUpperCase(),
    message: this.message,
    cssClass: this.css,
    buttons: ['OK']
  });
    await alert.present();
  }
async hideLoader() {
  setTimeout(async () => {
    const loading = await this.loadingController.getTop();
    if (loading) {
      await loading.dismiss();
    }
  }, 2000);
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
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'warning'
    });
    await toast.present();
  }
}
