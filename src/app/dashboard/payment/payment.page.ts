import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import {
  AlertController,
  LoadingController,
  NavController,
  PopoverController,
} from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { PolicyReqDto } from 'src/app/core/DTIModel';
import { DataService } from 'src/app/core/data.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
  bankParam: string[];
  banks: any[] = [];
  transactionId: any;
  cidNumber: string;
  policyNumber: any;
  txnAmount: number;
  policyType: string;
  orderNo: number;

  status: string;
  message: string;
  css: string;
  loading: any;

  paymentForm: FormGroup;

  travelInfo: any[];
  DomesticTravelInfo: PolicyReqDto = {
    carrierNo: '',
    carrierType: '',
    destination: '',
    duration: '',
    endDate: '',
    originPlace: '',
    policyCustomers: [],
  };

  accountMTP: string;
  remitterBankIdMTP: string;
  debtorCodeMTP: string;

  constructor(
    private route: ActivatedRoute,
    private alertCtrl: AlertController,
    private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private popoverController: PopoverController,
    private formBuilder: FormBuilder,
    private router: Router,
    private dataService: DataService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.bankParam = params['param'];
      this.transactionId = params['txnId'];
      this.orderNo = params['orderNo'];
      this.cidNumber = params['cidNo'];
      this.policyNumber = Math.floor(100000 + Math.random() * 900000);
      this.txnAmount = params['amount'];
      this.policyType = params['type'];
      this.DomesticTravelInfo = params['DomesticTravelInfo'];
    });

    for (let i = 0; i < this.bankParam.length; i++) {
      this.banks.push({
        value: this.bankParam[i].split('~')[0],
        text: this.bankParam[i].split('~')[1],
      });
    }

    this.createForm();
  }

  createForm() {
    this.paymentForm = this.formBuilder.group({
      bank: ['', Validators.required],
      accountNo: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.paymentForm.invalid) {
      return;
    }

    this.presentLoading();
    const bankId = this.paymentForm.get('bank').value;
    const accountNo = this.paymentForm.get('accountNo').value;
    this.hideLoader();

    this.dataService
      .sendAERequest(this.transactionId, bankId, accountNo)
      .subscribe(
        (res) => {
          const responseCheckSum = res[0].aeresponse.toString();
          const checkSumString = responseCheckSum.split('&');
          const status = checkSumString[0].split('=');

          if (status) {
            this.showOTPAlert();
            this.hideLoader();
          } else {
            this.hideLoader();
            this.status = 'Error';
            this.message = 'Problem occurred while processing payment. Please try again.';
            this.css = 'alert-error';
            this.presentAlert();

            if (this.policyType === 'life') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/life-detail'], navigationExtras);
            }
            if (this.policyType === 'rurallife') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/rural-life-detail-all'], navigationExtras);
            } else if (this.policyType === 'credit') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/credit-detail'], navigationExtras);
            } else if (this.policyType === 'deferred') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/deferred-detail'], navigationExtras);
            } else if (this.policyType === 'generalTp') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/motor-tp-renewal-detail'], navigationExtras);
            } else if (this.policyType === 'firesf') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/fire-sf-renewal-detail'], navigationExtras);
            } else if (this.policyType === 'mcp') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(['/dashboard/motor-cp-renewal-detail'], navigationExtras);
            } else if (this.policyType === 'mtp') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                  transactionId: this.transactionId,
                  success: 'true',
                },
              };
              this.router.navigate(['/dashboard/new-third-party-motor-insurance'], navigationExtras);
            }
          }
        },
        (error) => {
          this.hideLoader();
          this.status = 'Error';
          this.message = 'Problem occurred while processing payment. Please try again later';
          this.css = 'alert-error';
          this.presentAlert();
        }
      );
  }

  async showOTPAlert() {
    const alert = await this.alertCtrl.create({
      header: 'OTP Confirmation',
      inputs: [
        {
          name: 'otp',
          type: 'number',
          placeholder: 'Enter OTP code here',
        },
      ],
      buttons: [
        {
          text: 'Confirm',
          role: 'submit',
          handler: (data) => {
            if (data.otp !== '') {
              this.processOTP(data.otp);
            }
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

  processOTP(otp: string) {
    this.dataService.sendDRRequest(this.transactionId, otp).subscribe(
      (res) => {
        this.hideLoader();
        const response: any = res;
        const responseData = response[0].split('&');

        const debitAuthCode: string[] = responseData[9].split('=');
        const bfs_orderNo: string[] = responseData[8].split('=');
        const bfs_remitterBankId: string[] = responseData[7].split('=');
        const txnTime: string[] = responseData[5].split('=');

        const date = this.extractDate(txnTime[1]);
        const time = this.extractTime(txnTime[1]);

        if (this.policyType === 'RHI') {
          this.processRHIPayment(
            debitAuthCode[1],
            bfs_orderNo[1],
            bfs_remitterBankId[1],
            date
          );
        }

        const accountNo = this.paymentForm.get('accountNo').value;
        this.validateDebitAuthCode(
          debitAuthCode[1],
          bfs_remitterBankId[1],
          this.policyType,
          date,
          time,
          {
            transactionId: this.transactionId,
            transactionDate: date,
            remitterName: localStorage.getItem('name'),
            remitterBank: bfs_remitterBankId[1],
            remitterMobileNo: localStorage.getItem('mobile'),
            transactionStatus: debitAuthCode[1] === '00' ? 'SUCCESS' : 'FAILED',
            dataSource: 'MyRICB',
            remitterAccountNo: accountNo,
            authCode: debitAuthCode[1],
            responseCode: debitAuthCode[1],
          }
        );
      },
      (error) => {
        this.hideLoader();
        this.status = 'Error';
        this.message = 'Problem occurred while validating OTP. Please try again';
        this.css = 'alert-error';
        this.presentAlert();
      }
    );
  }

  extractDate(txnTime: string): string {
    return `${txnTime.substring(0, 4)}/${txnTime.substring(4, 6)}/${txnTime.substring(6, 8)}`;
  }

  extractTime(txnTime: string): string {
    let hour = parseInt(txnTime.substring(8, 10));
    const minute = txnTime.substring(10, 12);
    const seconds = txnTime.substring(12, 14);
    let amorpm = 'AM';

    if (hour > 12) {
      hour = hour - 12;
      amorpm = 'PM';
    } else if (hour === 12) {
      amorpm = 'PM';
    }

    return `${hour}:${minute}:${seconds} ${amorpm}`;
  }

  processRHIPayment(debitAuthCode: string, orderNo: string, remitterBankId: string, date: string) {
    const payload = {
      customerCid: this.cidNumber,
      customerName: 'Kezang wangmo',
      departmentCode: '13',
      policyAccountNo: this.policyNumber,
      amountPaid: this.txnAmount,
      orderReferenceNo: orderNo,
      transactionId: this.transactionId,
      transactionDate: date,
      remitterName: 'Amit Sharma',
      remitterBank: remitterBankId,
      remitterMobileNo: '17123456',
      transactionStatus: 'SUCCESS',
      dataSource: 'MyRICB',
      authCode: debitAuthCode,
      authId: debitAuthCode,
      createdDate: Date(),
      remitterCid: this.cidNumber,
      requestId: '0',
    };

    this.dataService.insertIntoTransactionTable(payload).subscribe(
      (response) => {},
      (error) => {
        this.processLocalRHIRecords(payload);
      }
    );

    const rawRecords = localStorage.getItem('RHIDATA');
    if (rawRecords) {
      const parsedRecords: any[] = JSON.parse(rawRecords);
      const policies = parsedRecords.map((rec, idx) =>
        this.mapLocalToPolicy(rec, idx, payload)
      );
      this.dataService.insertRHI(policies).subscribe();
    }
  }

  processLocalRHIRecords(payload: any) {
    const rawRecords = localStorage.getItem('RHI');
    if (!rawRecords) {
      return;
    }

    const parsedRecords: any[] = JSON.parse(rawRecords);
    const policies = parsedRecords.map((rec, idx) =>
      this.mapLocalToPolicy(rec, idx, {
        transactionId: payload.transactionId,
        transactionDate: payload.transactionDate,
        remitterName: payload.remitterName,
        remitterBank: payload.remitterBank,
        remitterMobileNo: payload.remitterMobileNo,
        transactionStatus: payload.transactionStatus,
        dataSource: payload.dataSource,
        authCode: payload.authCode,
        authId: payload.authId,
        createdDate: payload.createdDate,
      })
    );
    this.dataService.insertRHI(policies).subscribe();
  }

  mapLocalToPolicy(src: any, index: number, tx: any): any {
    const start = new Date(tx.transactionDate);
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);

    return {
      polSerialNo: Math.floor(100000 + Math.random() * 900000),
      id: Math.floor(Math.random() * 1000000),
      requestId: Math.floor(Math.random() * 1000000),
      transactionId: tx.transactionId,
      transactionDate: this.formatDate(tx.transactionDate),
      remitterName: tx.remitterName,
      remitterBank: tx.remitterBank,
      remitterMobileNo: tx.remitterMobileNo,
      transactionStatus: tx.transactionStatus,
      dataSource: tx.dataSource,
      authCode: tx.authCode,
      authId: tx.authId,
      responseCode: '00',
      updatedDate: this.formatDateOnly(tx.createdDate),
      remarks: 'Policy successfully created',
      remitterAccountNo: '11202005475',
      processCore: 'Y',
      errLog: 'err',
      underwritingYear: new Date(tx.transactionDate).getFullYear().toString(),
      policyStartDate: '2026-04-01T00:00:00',
      policyEndDate: '2027-03-31T00:00:00',
      dzongCode: src.DZONG_CODE,
      gewogCode: src.GEWOG_CODE,
      village: src.VILLAGE,
      customerCid: src.CITIZEN_ID,
      customerName: src.HEAD_FAMILY_NAME,
      previousPolicyNo: src.SERIAL_NO,
      householdNo: src.HOUSEHOLD_NO,
      houseCategory: src.HOUSE_CATEGORY,
      sumInsured: src.SUM_INSURED,
      familyPrem: src.INSUREDS_SHARE,
      subsidyPrem: src.SUBSIDY_PREM,
      totalPrem: src.PREMIUM,
      collectedPremium: src.COLLECTEDPREMIUM,
      collectionDate: this.formatDate(tx.transactionDate),
      statusCode: 'success',
    };
  }

  formatDate(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatDateOnly(date: string | Date): string {
    return this.formatDate(date);
  }

  validateDebitAuthCode(
    debitAuthCode: string,
    remitterBankId: string,
    typeOfPolicy: string,
    date: string,
    time: string,
    paymentData?: any
  ) {
    this.accountMTP = this.paymentForm.get('accountNo').value;
    this.remitterBankIdMTP = remitterBankId;
    this.debtorCodeMTP = debitAuthCode;

    const errorMessages = {
      '00': null,
      '03': 'Payment failed because of Invalid beneficiary',
      '05': 'Payment failed because your account is closed',
      '06': 'Payment failed because your account does not have sufficient balance',
      '12': 'Payment failed because of invalid transaction',
      '13': 'Payment failed because of invalid amount',
      '14': 'Payment failed because your account number is invalid',
      '30': 'Payment failed because of format error',
      '45': 'Payment failed because of duplicate beneficiary order number',
      '47': 'Payment failed because of invalid currency',
      '48': 'Payment failed because your transaction limit has exceeded',
      '51': 'Payment failed because of insufficient bank balance',
      '53': 'Payment failed because your account number is invalid',
      '55': 'Payment failed because you entered incorrect OTP number',
      '57': 'Payment failed because transaction is not permitted for your account',
    };

    if (debitAuthCode === '00') {
      this.status = 'Success';
      this.message = `You have successfully paid Nu.${this.txnAmount} for your ${typeOfPolicy} ${this.policyNumber} on ${date} at ${time}. Your transaction id is ${this.transactionId}`;
      this.css = 'alert-success';

      if (this.policyType === 'mtp' && paymentData) {
        this.createMTPPolicy(paymentData);
      } else {
        this.presentAlert();
      }
    } else {
      this.status = 'Error';
      this.message = errorMessages[debitAuthCode] || 'Payment failed, please try again';
      this.message += `. Your transaction id is ${this.transactionId}`;
      this.css = 'alert-error';
      this.presentAlert();
    }
  }

  async createMTPPolicy(paymentData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Processing payment and creating policy...',
      spinner: 'crescent',
    });
    await loading.present();

    try {
      const storedPolicyData = sessionStorage.getItem('pendingMTPPolicy');
      if (!storedPolicyData) {
        throw new Error('Policy data not found. Please try again.');
      }

      const policyData = JSON.parse(storedPolicyData);
      const accountNo = this.paymentForm.get('accountNo').value;

      const lifePaymentRequestBody = {
        cidNo: this.cidNumber,
        custName: policyData.customerName,
        deptCode: '15',
        policyNo: policyData.registrationNo,
        amount: this.txnAmount,
        orderNo: this.orderNo,
        remitterCid: this.cidNumber,
        authCode: paymentData.authCode,
        remitterBank: paymentData.remitterBank,
        remitterName: paymentData.remitterName,
        remitterAccountNo: paymentData.remitterAccountNo,
        responseCode: paymentData.responseCode,
        transactionId: paymentData.transactionId,
        transactionStatus: paymentData.transactionStatus,
      };

      const paymentRecordResponse = await this.http
        .post<any>('http://localhost:8080/insurance/insertLifePayment', lifePaymentRequestBody)
        .toPromise();

      this.updatePayment(
        this.transactionId,
        this.remitterBankIdMTP,
        this.accountMTP,
        this.debtorCodeMTP
      );

      const finalPolicyData = {
        ...policyData,
        transactionId: paymentData.transactionId,
        transactionDate: this.formatToDDMMYYYY(paymentData.transactionDate),
        remitterName: paymentData.remitterName,
        remitterCid: localStorage.getItem('cid'),
        remitterBank: paymentData.remitterBank,
        remitterMobileNo: paymentData.remitterMobileNo,
        transactionStatus: paymentData.transactionStatus,
        dataSource: paymentData.dataSource,
        remmiterAccountNo: accountNo,
        updatedDate: new Date().toISOString(),
        remarks: 'Policy created via mobile application after successful payment',
      };

      const response = await this.http
        .post<any>('http://localhost:8080/api/mtp-policies', finalPolicyData)
        .toPromise();

      await loading.dismiss();

      if (response.success) {
        sessionStorage.removeItem('pendingMTPPolicy');

        this.status = 'Success';
        this.message =
          `Payment successful and policy created!<br><br>` +
          `Payment Amount: Nu.${this.txnAmount}<br>` +
          `Policy Serial No: ${response.serialNo}<br>` +
          `Transaction ID: ${this.transactionId}<br>` +
          `Payment Date: ${paymentData.transactionDate}`;
        this.css = 'alert-success';

        this.presentAlert().then(() => {
          const navigationExtras: NavigationExtras = {
            queryParams: {
              success: 'true',
              serialNo: response.serialNo,
              transactionId: this.transactionId,
            },
          };
          this.router.navigate(['/dashboard/new-third-party-motor-insurance'], navigationExtras);
        });
      } else {
        throw new Error(response.message || 'Failed to create policy');
      }
    } catch (error: any) {
      await loading.dismiss();

      this.status = 'Error';
      this.message = `Payment was successful, but policy creation failed: ${
        error.message || 'Unknown error'
      }. Please contact support with transaction ID: ${this.transactionId}`;
      this.css = 'alert-error';
      this.presentAlert();
    }
  }

  formatToDDMMYYYY(dateString: string): string {
    let date: Date;

    if (dateString && dateString.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
      return dateString;
    }

    if (dateString && dateString.includes('T')) {
      date = new Date(dateString);
    } else if (dateString && dateString.includes('/')) {
      const parts = dateString.split('/');
      if (parts.length === 3) {
        date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      } else {
        date = new Date();
      }
    } else if (dateString && dateString.includes('-') && dateString.length === 10) {
      date = new Date(dateString);
    } else {
      date = new Date();
    }

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();

    return `${day}/${month}/${year}`;
  }

  updatePayment(transactionId: string, remitterBankId: string, bankAccountNo: string, debitAuthCode: string) {
    this.dataService
      .updatePaymentDetails(transactionId, remitterBankId, bankAccountNo, debitAuthCode, this.orderNo)
      .subscribe(
        (res) => {},
        (error) => {
          this.status = 'Error';
          this.message = `Payment update failed, please try again. Your transaction id is ${this.transactionId}`;
          this.css = 'alert-error';
          this.presentAlert();
        }
      );

    if (this.policyType === 'nyekor') {
      this.router.navigate(['/neykor-report']);
    } else if (this.policyType === 'DTI') {
      this.router.navigate(['/domestic-travel-insurance-report']);
    } else {
      this.navCtrl.navigateForward('/dashboard');
    }
  }



  back() {
    this.navCtrl.navigateForward('/dashboard');
  }

  async openPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: PopoverPage,
      event: ev,
      translucent: true,
      cssClass: 'my-custom-class',
      mode: 'md',
      showBackdrop: false,
    });
    return await popover.present();
  }

  presentLoading() {
    this.loading = this.loadingCtrl
      .create({
        message: 'Please wait, loading details',
        spinner: 'bubbles',
      })
      .then((res) => {
        res.present();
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
      buttons: ['OK'],
    });
    await alert.present();
  }

  get f() {
    return this.paymentForm.controls;
  }
}
