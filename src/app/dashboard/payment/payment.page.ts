import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import {
  AlertController,
  IonicSafeString,
  LoadingController,
  NavController,
  PopoverController,
} from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { PolicyReqDto } from 'src/app/core/DTIModel';
import { DataService } from 'src/app/core/data.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocalApiUrl } from 'src/app/app.constants';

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
  departmentCode: string;

  status: string;
  message: string;
  css: string;
  loading: any;
policyNo:any;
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
      this.policyNo = params['policyNo'];
      console.log(params, 'DomesticTravelInfo');
    });

    console.log(this.bankParam);
    console.log(this.transactionId);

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
    //this below api you need to hit after the response comes from entering otp
    // this.dataService.getDtiNyekorDetails("sssss").subscribe(
    //   (Response)=>{
    //     console.log(Response , "report response data")
    //   },
    //   (Error)=>{
    //     console.log(Error,"error")
    //   }
    // )
    // this.dataService.insertNyekorDtiPolicy(this.DomesticTravelInfo)
    if (this.paymentForm.invalid) {
      return;
    } else {
      this.presentLoading();
      const bankId = this.paymentForm.get('bank').value;
      const accountNo = this.paymentForm.get('accountNo').value;
      this.hideLoader();
      this.dataService
        .sendAERequest(this.transactionId, bankId, accountNo)
        .subscribe((res) => {
          const responseCheckSum = res[0].aeresponse.toString();
          const checkSumString = responseCheckSum.split('&');
          const status = checkSumString[0].split('=');
          if (status) {
            this.showOTPAlert();
            this.hideLoader();
          } else {
            this.hideLoader();
            this.status = 'Error';
            this.message =
              'Problem occurred while processing payment. Please try again.';
            this.css = 'alert-error';
            this.presentAlert();

            if (this.policyType === 'life') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/life-detail'],
                navigationExtras
              );
            }
            if (this.policyType === 'rurallife') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/rural-life-detail-all'],
                navigationExtras
              );
            } else if (this.policyType === 'credit') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/credit-detail'],
                navigationExtras
              );
            } else if (this.policyType === 'deferred') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/deferred-detail'],
                navigationExtras
              );
            } else if (this.policyType === 'generalTp') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/motor-tp-renewal-detail'],
                navigationExtras
              );
            } else if (this.policyType === 'firesf') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/fire-sf-renewal-detail'],
                navigationExtras
              );
            } else if (this.policyType === 'mcp') {
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                },
              };
              this.router.navigate(
                ['/dashboard/motor-cp-renewal-detail'],
                navigationExtras
              );
            } else if (this.policyType === 'mtp') {
              // Handle new Motor Third Party insurance
              let navigationExtras: NavigationExtras = {
                queryParams: {
                  param: this.policyNumber,
                  payType: this.policyType,
                  remitterCid: this.cidNumber,
                  transactionId: this.transactionId,
                  success: 'true',
                },
              };
              this.router.navigate(
                ['/dashboard/new-third-party-motor-insurance'],
                navigationExtras
              );
            }
          }
        }),
        (Error) => {
          this.hideLoader();
          console.log('3', Error);

          this.status = 'Error';
          this.message =
            'Problem occurred while processing payment. Please try again later';
          this.css = 'alert-error';
          this.presentAlert();
        };
    }
  }

  async showOTPAlert() {
    console.log('otp trigerred');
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
            // const content =
            //   'Kuzuzangpola. A premium of Nu.1 deposited for Domestic Travel Insurance Policy No/2023 on 31/8/2023';
            // const contentNykeor =
            //   'Kuzuzangpola. A premium of Nu.1 deposited for Nyekor Nyensung Policy No/2023 on 31/8/2023';
            // const RHIContent = `Kuzuzangpola! You have deposited Nu. 1 for rural housing insurance for the policy period 01/04/2024 to 31/03/2025 on 8/31/2023 against transactionId ${this.transactionId}`;
            // this.dataService
            //   .sendSMS(RHIContent, 17835232)
            //   .subscribe((Response) => {
            //     console.log(Response, 'dsfdsf');
            //   });
            // this.validateDebitAuthCode('00', [1], 222, 11, 11);
            if (data.otp !== '') {
              // this.presentLoading();
              this.dataService
                .sendDRRequest(this.transactionId, data.otp)
                .subscribe((res) => {
                  console.log(res);
                  this.hideLoader();
                  // const response = res.data.toString();
                  const response: any = res;
                  const responseData = response[0].split('&');
                  // const responseData = response;
                  let debitAuthCode: string[] = responseData[9].split('=');
                  let bfs_orderNo: string[] = responseData[8].split('=');
                  let bfs_remitterBankId: string[] = responseData[7].split('=');
                  let txnTime: string[] = responseData[5].split('=');
                  let date: string =
                    txnTime[1].charAt(0) +
                    txnTime[1].charAt(1) +
                    txnTime[1].charAt(2) +
                    txnTime[1].charAt(3) +
                    '/' +
                    txnTime[1].charAt(4) +
                    txnTime[1].charAt(5) +
                    '/' +
                    txnTime[1].charAt(6) +
                    txnTime[1].charAt(7);
                  let hour: string =
                    txnTime[1].charAt(8) + txnTime[1].charAt(9);
                  let minute: string =
                    txnTime[1].charAt(10) + txnTime[1].charAt(11);
                  let seconds: string =
                    txnTime[1].charAt(12) + txnTime[1].charAt(13);
                  let amorpm: string;

                  if (parseInt(hour) > 12) {
                    let h: any = parseInt(hour) - 12;
                    hour = h.toString();
                    amorpm = 'PM';
                  } else if (parseInt(hour) == 12) {
                    amorpm = 'PM';
                  } else {
                    amorpm = 'AM';
                  }

                  let time: string =
                    hour + ':' + minute + ':' + seconds + ' ' + amorpm;

                  if (this.policyType == 'RHI') {
                    const payload = {
                      customerCid: this.cidNumber,
                      customerName: 'Kezang wangmo',
                      departmentCode: '13',
                      policyAccountNo: this.policyNumber,
                      amountPaid: this.txnAmount,
                      orderReferenceNo: bfs_orderNo[1],
                      transactionId: this.transactionId,
                      transactionDate: date,
                      remitterName: 'Amit Sharma',
                      remitterBank: bfs_remitterBankId[1],
                      remitterMobileNo: '17123456',
                      transactionStatus: 'SUCCESS',
                      dataSource: 'MyRICB',
                      authCode: debitAuthCode[1],
                      authId: debitAuthCode[1],
                      createdDate: Date(),
                      remitterCid: this.cidNumber,
                      requestId: '0',
                    };

                    this.dataService
                      .insertIntoTransactionTable(payload)
                      .subscribe(
                        (Response) => {},
                        (error) => {
                          const rawRecords = localStorage.getItem('RHI');
                          if (!rawRecords) {
                            console.warn('No local records found under “RHI”');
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
                          this.dataService
                            .insertRHI(policies)
                            .subscribe((Response) => {}),
                            (Error) => {};
                        }
                      );

                    const rawRecords = localStorage.getItem('RHIDATA');
                    if (!rawRecords) {
                      console.warn('No local records found under “RHI”');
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
                    this.dataService
                      .insertRHI(policies)
                      .subscribe((Response) => {}),
                      (Error) => {};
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
                      remitterName: 'Mobile App User',
                      remitterBank: bfs_remitterBankId[1],
                      remitterMobileNo: this.cidNumber,
                      transactionStatus:
                        debitAuthCode[1] === '00' ? 'SUCCESS' : 'FAILED',
                      dataSource: 'MyRICB',
                      remitterAccountNo: accountNo,
                      authCode: debitAuthCode[1],
                      responseCode: debitAuthCode[1],
                    },
                    bfs_orderNo[1]
                  );
                  let typeOfPolicy = null;
                  if (this.policyType == 'credit') {
                  this.departmentCode = '1'
                    typeOfPolicy = 'Loan Account';
                    console.log('credit consoled');
                  } else if (this.policyType == 'rurallife') {
                    typeOfPolicy = 'House No';
                  } else if (this.policyType == 'generalTp') {
                    typeOfPolicy = 'Policy No';
                  } else if (this.policyType == 'otip') {
                    typeOfPolicy = 'Policy ID';
                  } else {
                    typeOfPolicy = 'Policy';
                  }
                }),
                (error: any) => {
                  this.hideLoader();
                  this.status = 'Error';
                  this.message =
                    'Problem occurred while validating OTP. Please try again';
                  this.css = 'alert-error';
                  this.presentAlert();
                  console.log('error logged');
                };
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

  mapLocalToPolicy(
    src: any,
    index: number,
    tx: {
      transactionId: string;
      transactionDate: string;
      remitterName: string;
      remitterBank: string;
      remitterMobileNo: string;
      transactionStatus: string;
      dataSource: string;
      authCode: string;
      authId: string;
      createdDate: string; // you already store this in payload
    }
  ): any {
    /* If you also want editable start/end dates, compute them here or
     pass them in through tx as well. */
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
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  validateDebitAuthCode(
    debitAuthCode,
    remitterBankId,
    typeOfPolicy,
    date,
    time,
    paymentData?: any,
    orderNo?: any
  ) {
    console.log(
      debitAuthCode,
      'debitAuthCode',
      remitterBankId,
      'remitterBankId',
      typeOfPolicy,
      'typeOfPolicy',
      date,
      'date',
      time,
      'time'
    );
    console.log("paymentData" + paymentData);
    if (debitAuthCode === '00') {
      console.log('success')
      this.status = 'Success';
      this.message =
        'You have successfully paid Nu.' +
        this.txnAmount +
        ' for your ' +
        typeOfPolicy +
        ' ' +
        this.policyNumber +
        ' on ' +
        date +
        ' at ' +
        time +
        '. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-success';

    } else if (debitAuthCode === '03') {
      this.status = 'Error';
      this.message =
        'Payment failed because of Invalid beneficiary. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '05') {
      this.status = 'Error';
      this.message =
        'Payment failed because your account is closed. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '06') {
      this.status = 'Error';
      this.message =
        'Payment failed because your account doesnot have sufficient balance. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '12') {
      this.status = 'Error';
      this.message =
        'Payment failed because of invalid transaction. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '13') {
      this.status = 'Error';
      this.message =
        'Payment failed because of invalid amount. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '14') {
      this.status = 'Error';
      this.message =
        'Payment failed because your account number is invalid. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '30') {
      this.status = 'Error';
      this.message =
        'Payment failed because of format error. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '45') {
      this.status = 'Error';
      this.message =
        'Payment failed because of duplicate beneficiary order number. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '47') {
      this.status = 'Error';
      this.message =
        'Payment failed because of invalid currency. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '48') {
      this.status = 'Error';
      this.message =
        'Payment failed because your transaction limit has exceeded. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '51') {
      this.status = 'Error';
      this.message =
        'Payment failed because of insufficient bank balance. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '53') {
      this.status = 'Error';
      this.message =
        'Payment failed because your account number is invalid. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '57') {
      this.status = 'Error';
      this.message =
        'Payment failed because transaction is not permitted for your account. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else if (debitAuthCode === '55') {
      this.status = 'Error';
      this.message =
        'Payment failed because you entered incorrect OTP number. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    } else {
      this.status = 'Error';
      this.message =
        'Payment failed, please try again. Your transaction id is ' +
        this.transactionId;
      this.css = 'alert-error';
    }


    //department code
    // if (this.policyType == 'credit') {
    //     this.departmentCode = '1'
    // } else if (this.policyType == 'life'){
    //   this.departmentCode = '2'
    // }

    this.accountMTP = this.paymentForm.get('accountNo').value;
    this.remitterBankIdMTP = remitterBankId;
    this.debtorCodeMTP = debitAuthCode
     const payment = {
            custCid: this.cidNumber,
            txnId: this.transactionId,
            remitterName: localStorage.getItem('name'),
            remitterBank: remitterBankId,
            custName: localStorage.getItem('name'),
            deptCode: '00',
            accNo: this.paymentForm.get('accountNo').value,
            authCode: '00', // '00' for success, anything else for failed
            orderNo: orderNo,
            dataSource: 'MyRICB',
            actualTxnDate: this.formatDateTime(date, time), // Must be in dd/MM/yyyy HH:mm:ss format
            policyNo: this.policyNo ,
            amount:  this.txnAmount,
            mobileNo: localStorage.getItem('mobile')
          };
      this.insertPaymentTransaction(payment).subscribe((response)=>{
 // Create MTP policy after successful payment
    if (debitAuthCode === '00' && this.policyType === 'mtp' && paymentData) {
      this.createMTPPolicy(paymentData);
    } else {
      this.presentAlert();
    }    },
    (error) => {
      console.log(error);
    });
    // // Create MTP policy after successful payment
    // if (debitAuthCode === '00' && this.policyType === 'mtp' && paymentData) {
    //   this.createMTPPolicy(paymentData);
    // } else {
    //   this.presentAlert();
    // }
  }


  formatDateTime(date: string, time: string): string {
  // Split the date (2025/09/09)
  const dateParts = date.split('/');
  const year = dateParts[0];
  const month = dateParts[1];
  const day = dateParts[2];

  // Convert to dd/MM/yyyy format
  const formattedDate = `${day}/${month}/${year}`;

  // Parse time (11:34:49 AM)
  const timeParts = time.split(' ');
  const timeOnly = timeParts[0]; // "11:34:49"
  const ampm = timeParts[1]; // "AM" or "PM"

  const [hours, minutes, seconds] = timeOnly.split(':');
  let hour24 = parseInt(hours);

  // Convert to 24-hour format if needed
  if (ampm === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (ampm === 'AM' && hour24 === 12) {
    hour24 = 0;
  }

  // Format hour to ensure 2 digits
  const formattedTime = `${hour24.toString().padStart(2, '0')}:${minutes}:${seconds}`;

  // Combine date and time
  return `${formattedDate} ${formattedTime}`;
}

  insertPaymentTransaction(paymentData: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const payload = {
      custCid: paymentData.custCid,
      txnId: paymentData.txnId,
      remitterName: paymentData.remitterName,
      remitterBank: paymentData.remitterBank,
      custName: paymentData.custName,
      deptCode: paymentData.deptCode,
      accNo: paymentData.accNo,
      authCode: paymentData.authCode,
      orderNo: paymentData.orderNo,
      dataSource: paymentData.dataSource,
      actualTxnDate: paymentData.actualTxnDate, // Format: "dd/MM/yyyy HH:mm:ss"
      policyNo: paymentData.policyNo,
      amount: paymentData.amount,
      mobileNo: paymentData.mobileNo
    };

    return this.http.post<any>(`${LocalApiUrl}/insertPaymentTrans`, payload, { headers })
  }

  accountMTP
  remitterBankIdMTP
  debtorCodeMTP
  updatePayment(transactionId, remitterBankId, bankAccountNo, debitAuthCode) {
    this.dataService
      .updatePaymentDetails(
        transactionId,
        remitterBankId,
        bankAccountNo,
        debitAuthCode,
        this.orderNo
      )
      .subscribe((res) => {
        console.log('Payment updated successful: ' + res);
      }),
      (Error) => {
        this.status = 'Error';
        this.message =
          'Payment update failed, please try again. Your transaction id is ' +
          this.transactionId;
        this.css = 'alert-error';
        this.presentAlert();
      };

    if (this.policyType === 'nyekor') {
      this.router.navigate(['/neykor-report']);
      console.log('nyekor');
    } else if (this.policyType === 'DTI') {
      this.router.navigate(['/domestic-travel-insurance-report']);
      console.log('DTI');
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
      buttons: ['OK'],
    });
    await alert.present();
  }

  // NEW: Create MTP policy after successful payment
  async createMTPPolicy(paymentData: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Processing payment and creating policy...',
      spinner: 'crescent',
    });
    await loading.present();

    try {
      // Get the stored policy data from localStorage or session
      const storedPolicyData = sessionStorage.getItem('pendingMTPPolicy');

      if (!storedPolicyData) {
        throw new Error('Policy data not found. Please try again.');
      }

      const policyData = JSON.parse(storedPolicyData);
      const accountNo = this.paymentForm.get('accountNo').value;

      // First: Call insertLifePayment with all payment details
      // Create the request body object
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

      // Make the POST request with the request body
      const paymentRecordResponse = await this.http
        .post<any>(
          `${LocalApiUrl}/insurance/insertLifePayment`,
          lifePaymentRequestBody
        )
        .toPromise();
this.accountMTP = this.paymentForm.get('accountNo').value;
    this.remitterBankIdMTP
      console.log('Payment record inserted:', paymentRecordResponse);
 this.updatePayment(
      this.transactionId,
      this.remitterBankIdMTP,
      this.accountMTP,
      this.debtorCodeMTP
    );
      // Update policy data with actual payment information
      const finalPolicyData = {
        ...policyData,
        transactionId: paymentData.transactionId,
        transactionDate: this.formatToDDMMYYYY(paymentData.transactionDate),
        remitterName: paymentData.remitterName,
        remitterBank: paymentData.remitterBank,
        remitterMobileNo: paymentData.remitterMobileNo,
        transactionStatus: paymentData.transactionStatus,
        dataSource: paymentData.dataSource,
        remmiterAccountNo: accountNo,
        updatedDate: new Date().toISOString(),
        remarks:
          'Policy created via mobile application after successful payment',
      };

      // Second: Call the MTP policy creation API
      const response = await this.http
        .post<any>(`${LocalApiUrl}/api/mtp-policies`, finalPolicyData)
        .toPromise();

      await loading.dismiss();

      if (response.success) {
        // Clear stored policy data
        sessionStorage.removeItem('pendingMTPPolicy');

        // Show success message with policy creation details
        this.status = 'Success';
        this.message =
          `Payment successful and policy created!<br><br>` +
          `Payment Amount: Nu.${this.txnAmount}<br>` +
          `Policy Serial No: ${response.serialNo}<br>` +
          `Transaction ID: ${this.transactionId}<br>` +
          `Payment Date: ${paymentData.transactionDate}`;
        this.css = 'alert-success';

        this.presentAlert().then(() => {
          // Navigate back to the motor insurance page with success flag
          let navigationExtras: NavigationExtras = {
            queryParams: {
              success: 'true',
              serialNo: response.serialNo,
              transactionId: this.transactionId,
            },
          };
          this.router.navigate(
            ['/dashboard/new-third-party-motor-insurance'],
            navigationExtras
          );
        });
      } else {
        throw new Error(response.message || 'Failed to create policy');
      }
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error creating MTP policy:', error);

      this.status = 'Error';
      this.message = `Payment was successful, but policy creation failed: ${
        error.message || 'Unknown error'
      }. Please contact support with transaction ID: ${this.transactionId}`;
      this.css = 'alert-error';
      this.presentAlert();
    }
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
        date = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        console.log('Parsed YYYY/MM/DD format');
      } else {
        date = new Date();
      }
    }
    // If it's in YYYY-MM-DD format, convert
    else if (
      dateString &&
      dateString.includes('-') &&
      dateString.length === 10
    ) {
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

  // convenience getter for easy access to form fields
  get f() {
    return this.paymentForm.controls;
  }
}
