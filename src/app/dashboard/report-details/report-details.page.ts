import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { REPORT_URL } from 'src/app/app.constants';
import { PDFGenerator } from '@ionic-native/pdf-generator/ngx';
import { DatePipe } from '@angular/common';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';
import { FileOpener } from '@ionic-native/file-opener/ngx';
import { File, IWriteOptions } from '@ionic-native/file/ngx';
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts.pdfMake.vfs;
@Component({
  selector: 'app-report-details',
  templateUrl: './report-details.page.html',
  styleUrls: ['./report-details.page.scss'],
})
export class ReportDetailsPage implements OnInit {
  param!: any;
  policyNumbers: any[] = [];
  cidNo!: string;
  polNo:any;
  policyType!: string;
  loading: any;
  policyTitle = false;
  creditTitle = false;
  loanReportFlag = false;
  gisReportFlag = false;
  selfReportFlag = false;
  mtpReportFlag = false;
  otipReportFlag = false;
  ppfReportFlag = false;
  giReportFlag = false;
  deferredPolFlag = false;
  immediatePolFlag = false;
  emptyFlag = false;
  pdfViewFlag = false;

  fromDate!: any;
  toDate!: any;
  pdfSrc!: SafeResourceUrl;

  LoanStatementData:any

  constructor(
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private popoverController: PopoverController,
    private alertCtrl: AlertController,
    public sanitizer: DomSanitizer,
    private router: Router,
    private navCtrl: NavController,
    private loadingCtrl: LoadingController,
    private pdfGenerator:PDFGenerator,
    private dataService: DataService,
    private file: File, private fileOpener: FileOpener
  ) {
    this.policyNumbers = this.dataService.getData();
   }

  ngOnInit() {
    this.policyTitle = false;
    this.creditTitle = false;
    this.loanReportFlag = false;
    this.ppfReportFlag = false;
    this.gisReportFlag = false;
    this.giReportFlag = false;
    this.selfReportFlag = false;

    this.mtpReportFlag = false;
    this.otipReportFlag = false;

    this.route.queryParams.subscribe(params => {
      // this.param = params['param'];
      this.cidNo = params['cid'];
      this.policyType = params['type'];
    });

    // if(this.param !== undefined){
    //   this.policyNumbers = this.param;
    // }

    console.log(this.policyNumbers);
    console.log(this.cidNo);
    console.log(this.policyType);
    console.log(this.param);

    if(this.policyNumbers.length > 0) {
      if(this.policyType == "loanReport"){
        this.loanReportFlag = true;
        this.creditTitle = true;

      } if(this.policyType == "ppfReport"){
        this.ppfReportFlag = true;
        this.policyTitle = true;

      } if(this.policyType == "gisReport"){
        this.gisReportFlag = true;
        this.policyTitle = true;
      }if(this.policyType == "giReport"){
        this.giReportFlag = true;
        this.policyTitle = true;
      }if(this.policyType == "selfReport"){
        this.selfReportFlag = true;
        this.policyTitle = true;
      }
    } else {
      this.emptyFlag = true;
    }
  }

    //backButton
    back() {
      this.navCtrl.navigateForward('/dashboard');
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

    //getPDFreport
    getPDFreport(policyNo:any,prodCode:any){
      if(prodCode === 'PR00000043'){
       const url = `${REPORT_URL}/motorTpDocument.php?polNo=${policyNo}`;
       let options = {
         documentSize: 'A4',
         type: 'share',
         fileName: 'MTP Schedule.pdf',
       }

       this.pdfGenerator.fromURL(url, options).
         then(resolve => {
           console.log(resolve);
         }
         ).catch((err) => {
           console.error(err);
         });
      }else if (prodCode === 'PR00000032'){
       const url = `${REPORT_URL}/otipDocument.php?polNo=${policyNo}`;
       let options = {
         documentSize: 'A4',
         type: 'share',
         fileName: 'OTIP Schedule.pdf',
       }

       this.pdfGenerator.fromURL(url, options).
         then(resolve => {
           console.log(resolve);
         }
         ).catch((err) => {
           console.error(err);
         });
      }else if (prodCode === 'PR00000041'){
       const url = `${REPORT_URL}/mcpDocument.php?polNo=${policyNo}`;
       let options = {
         documentSize: 'A4',
         type: 'share',
         fileName: 'Motor Comprehensive Schedule.pdf',
       }

       this.pdfGenerator.fromURL(url, options).
         then(resolve => {
           console.log(resolve);
         }
         ).catch((err) => {
           console.error(err);
         });
      }
      else if (prodCode === 'PR00000009'){
       const url = `${REPORT_URL}/fireDocument.php?polNo=${policyNo}`;
       let options = {
         documentSize: 'A4',
         type: 'share',
         fileName: 'Fire-SF Schedule.pdf',
       }

       this.pdfGenerator.fromURL(url, options).
         then(resolve => {
           console.log(resolve);
         }
         ).catch((err) => {
           console.error(err);
         });
      }
     }

    //policyDetails
    policyDetails(policyNo:any, type:any){
      console.log(policyNo)
      this.showDatePickerAlert(policyNo)

    // if(type === 'loanReportPdf'){
    //   this.showDatePickerAlert(policyNo);
    // } else if(type === 'gisReportPdf'){
    //   const url = `${REPORT_URL}/gis-memo.php?cid=${this.cidNo}`;
    //   this.emptyFlag = false;
    //   this.pdfViewFlag = true;
    //   this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    // } else if(type === 'ppfReportPdf'){
    //   const url = `${REPORT_URL}/ppf-memo.php?cid=${this.cidNo}`;
    //   this.emptyFlag = false;
    //   this.pdfViewFlag = true;
    //   this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    // } else if(type === 'generateLoanPDF'){
    //   const fromDate = this.datePipe.transform(this.fromDate, 'yyyy-MM-dd');
    //   const toDate = this.datePipe.transform(this.toDate, 'yyyy-MM-dd');
    //   const url = `${REPORT_URL}/loanstatement.php?CREDIT_ID=${policyNo}&FROM_DATE=${fromDate}&TO_DATE=${toDate}`;
    //   console.log(`url: ${url}`);
    //   this.emptyFlag = false;
    //   this.pdfViewFlag = true;
    //   this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    // }
  }

  //showDatePickerAlert
  async showDatePickerAlert(policyNo:any) {
    const alert = await this.alertCtrl.create({
      header: 'Select Date',
      inputs: [
        {
          name: 'fromDate',
          type : 'date',
          label: 'From Date',
          placeholder: 'From Date'
        },
        {
          name: 'toDate',
          type : 'date',
          label: 'To Date',
          placeholder: 'To Date'
        }
      ],
      buttons: [
        {
          text: 'Submit',
          role: 'submit',
          handler: data => {
            this.fromDate = new Date(data.fromDate);
            this.toDate = new Date(data.toDate);
            const timeDifference = this.toDate - this.fromDate;

            // Calculate the number of months in the difference
            const monthsDifference = timeDifference / (1000 * 60 * 60 * 24 * 30.44); // Approximate average number of days in a month

            // Check if the duration is more than 3 months
            if (monthsDifference > 3) {
              console.log('cancel');
              this.presentAlert()
            }else {
              this.presentLoading()
              const formattedFromDate = this.formatDate(this.fromDate);
              const formattedToDate = this.formatDate(this.toDate);
              this.dataService.LoanStatement(policyNo, formattedFromDate, formattedToDate).subscribe((Response)=>{
                console.log(Response);
                this.LoanStatementData = Response;
                this.hideLoader()
                this.pdfViewFlag = true;
              })
            }
            alert.dismiss();
            // this.policyDetails(policyNo, 'generateLoanPDF');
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

  formatDate(dateString: string): string {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = new Date(dateString);
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }

  async presentAlert() {
    const alert = await this.alertCtrl.create({
      header: 'Alert !!',
      subHeader: '',
      message: 'Please visit nearest ricbl office for more than 3 months statement',
      buttons: ['Ok'],
    });

    await alert.present();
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

  async generateCertificateWithTable(LoanStatementData: any) {
    console.log(LoanStatementData)
    const body:any = [
      [
        {
          text: 'DATE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'DESCRIPTION',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'REF.NO',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'DISBURSEMENT',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'REPAYMENTS',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '[REPAYMENTS ADJUSTED]',
          bold: true,
          style: 'tableHeaderSecond',
          colSpan: 3,
        },
        {},{},
        {
          text: 'INTEREST ACCRURED',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'PRINCIPAL BALANCE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'PRINCIPAL DUE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'INTEREST DUE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'TOTAL OD AMT',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'ADVANCE PAYMENT',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'LATE FEE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'NO.OF OD IN DAYS',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'BALANCE OUTSTANDING',
          bold: true,
          style: 'tableHeaderSecond',
        },
      ],
      [
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'PRINCIPAL',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'INTEREST',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: 'LATE FEE',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
        {
          text: '',
          bold: true,
          style: 'tableHeaderSecond',
        },
      ],
    ];
    for (const rowData of LoanStatementData?.TRANSACTION_DETAILS) {
      body.push([
        { text: rowData.DATE, style: 'tableContentSecond' },
        { text: rowData.DESCRIPTION, style: 'tableContentSecond' },
        { text: rowData.REF_NO, style: 'tableContentSecond' },
        { text: rowData.DISBURSEMENT, style: 'tableContentSecond' },
        { text: rowData.REPAYMENTS, style: 'tableContentSecond' },
        { text: rowData.REPAYMENTS_ADJUSTED_PRINCIPAL, style: 'tableContentSecond' },
        { text: rowData.REPAYMENTS_ADJUSTED_INTEREST, style: 'tableContentSecond' },
        { text: rowData.REPAYMENTS_ADJUSTED_LATE_FEE, style: 'tableContentSecond' },
        { text: rowData.INTEREST_ACCRURED, style: 'tableContentSecond' },
        { text: rowData.PRINCIPAL_BALANCE, style: 'tableContentSecond' },
        { text: rowData.PRINCIPAL_DUE, style: 'tableContentSecond' },
        { text: rowData.INTEREST_DUE, style: 'tableContentSecond' },
        { text: rowData.TOTAL_OD_AMT, style: 'tableContentSecond' },
        { text: rowData.ADVANCE_PAYMENT, style: 'tableContentSecond' },
        { text: rowData.LATE_FEE, style: 'tableContentSecond' },
        { text: rowData.NO_OF_OD_IN_DAYS, style: 'tableContentSecond' },
        { text: rowData.BALANCE_OUTSTANDING, style: 'tableContentSecond' },
        { text: rowData.NO_OF_OD_IN_DAYS, style: 'tableContentSecond' },
      ]);
    }
    console.log(body)
    let docDefinition = {
      content: [
        {
          image: await this.getBase64ImageFromURL(
            "../../../assets/SOA.png"
          ),
          width: 300,
          height: 100,
          alignment: 'center',
          style: 'underLine',
          margin: [0, 0, 0, 0],
        },
        {
          text: 'CREDIT DEPARTMENT',
          bold: true,
          alignment: 'center',
          margin: [0, 0, 0, 20],
        },
        [
          {
            margin: [0, 0, 0, 10],
            table: {
              widths: ['30%', '30%', '40%'],
              body: [
                [
                  {
                    text: 'STATEMENT OF LOAN ACCOUNT FOR THE PERIOD',
                    bold: true,
                    style: 'tableHeader',
                    colSpan: 2,
                  },
                  {},
                  {
                    text: `REPORT GENERATION DATE: ${this.datePipe.transform(new Date(), 'longDate')}`,
                    bold: true,
                    style: 'tableHeader',
                  },

                ],
                [
                  {
                    text: `LAN : ${LoanStatementData?.LOAN_DETAILS.LAN}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `SANCTION AMOUNT : ${LoanStatementData?.LOAN_DETAILS.SANCTION_AMOUNT} `,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOP UP AMOUNT : ${LoanStatementData?.LOAN_DETAILS.TOP_UP_AMOUNT}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `CUSTOMER NAME : ${LoanStatementData?.LOAN_DETAILS.CUSTOMER_NAME}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `DISBURSEMENT DATE : ${LoanStatementData?.LOAN_DETAILS.DISBURSEMENT_DATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOP UP DATE : ${LoanStatementData?.LOAN_DETAILS.TOP_UP_DATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `PRODUCT : ${LoanStatementData?.LOAN_DETAILS.PRODUCT}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TERM(IN MONTHS) : ${LoanStatementData?.LOAN_DETAILS.TERM_IN_MONTHS}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `RESCHEDULE DATE : ${LoanStatementData?.LOAN_DETAILS.RESCHEDULE_DATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `BRANCH NAME : ${LoanStatementData?.LOAN_DETAILS.BRANCH_NAME}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `EXPIRY DATE : ${LoanStatementData?.LOAN_DETAILS.EXPIRY_DATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `MORATORIUM PERIOD : ${LoanStatementData?.LOAN_DETAILS.MORATORIUM_PERIOD}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `MOBILE NUMBER : ${LoanStatementData?.LOAN_DETAILS.MOBILE_NUMBER}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `SECURITY VALUE : ${LoanStatementData?.LOAN_DETAILS.SECURITY_VALUE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOTAL DISBURSED AMOUNT : ${LoanStatementData?.LOAN_DETAILS.TOTAL_DISBURSED_AMOUNT}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `REG. EMAIL ID : ${LoanStatementData?.LOAN_DETAILS.MAIL_ID}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `INITIAL INTEREST RATE % : ${LoanStatementData?.LOAN_DETAILS.INITIAL_INTEREST_RATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOTAL REPAYMENT : ${LoanStatementData?.LOAN_DETAILS.TOTAL_REPAYMENT}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `LOAN PURPOSE : ${LoanStatementData?.LOAN_DETAILS.LOAN_PURPOSE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `REVISED INTEREST RATE % : ${LoanStatementData?.LOAN_DETAILS.REVISED_INTERES_RATE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOTAL PRINCIPAL PAID : ${LoanStatementData?.LOAN_DETAILS.TOTAL_PRINCIPAL_PAID}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `INSURANCE VALIDITY : ${LoanStatementData?.LOAN_DETAILS.INSURANCE_VALIDITY}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `INSTALLMENT AMOUNT : ${LoanStatementData?.LOAN_DETAILS.INSTALLMENT_AMOUNT}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOTAL INTEREST PAID : ${LoanStatementData?.LOAN_DETAILS.TOTAL_INTEREST_PAID}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `REPAYMENT MODE : ${LoanStatementData?.LOAN_DETAILS.REPAYMENT_MODE}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `REPAYMENT FROM : ${LoanStatementData?.LOAN_DETAILS.REPAYABLE_FROM}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: `TOTAL PENALTY PAID : ${LoanStatementData?.LOAN_DETAILS.TOTAL_PENALITY_PAID}`,
                    bold: true,
                    style: 'tableContent',
                  },
                ],
                [
                  {
                    text: `MAILING ADDRESS : ${LoanStatementData?.LOAN_DETAILS.MAILING_ADDRESS}`,
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: '',
                    bold: true,
                    style: 'tableContent',
                  },
                  {
                    text: '',
                    bold: true,
                    style: 'tableContent',
                  },
                ],
              ],
            },
          },
          {
            margin: [0, 0, 0, 10],
            table: {
              widths: ['25%', '25%', '25%', '25%'],
              body: [
                [
                  {
                    text: 'OTHER DETAILS',
                    bold: true,
                    style: 'tableHeader',
                    colSpan: 2,
                  },
                  {
                    text: 'LOAN/RELATIONSHIP',
                    bold: true,
                    style: 'tableHeader',
                  },
                  {
                    text: 'CID',
                    bold: true,
                    style: 'tableHeader',
                  },
                  {
                    text: 'MAILING ADDRESS',
                    bold: true,
                    style: 'tableHeader',
                  },
                ]
              ],
            },
          },
          {
            margin: [0, 0, 0, 10],
            table: {
              widths: ['5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%', '5.882352941176471%'],
              body: body,
            },
          },
        ]
      ],
      styles: {
        sectionHeader: {
          fontSize: 14,
          bold: true,
          margin: [0, 10],
        },
        tableHeader: {
          // noWrap: true,
          fontSize: 9,
          alignment: 'flex-start',
          fillColor: '#3880ff', // Background color for the entire column
        },
        tableHeaderSecond: {
          // noWrap: true,
          fontSize: 6,
          alignment: 'flex-start',
          fillColor: '#3880ff', // Background color for the entire column
        },
        tableContent: {
          noWrap: true,
          fontSize: 6,
          alignment: 'flex-start',
        },
        tableContentSecond: {
          fontSize: 6,
          alignment: 'flex-start',
        },
        underLine: {
          decoration: 'underline',
        },

      },
    };

    const pdfDocGenerator = pdfMake.createPdf(docDefinition);
    pdfDocGenerator.getBlob(async (blob: Blob) => {
      // Save the PDF file to the device's file system
      const fileName = 'loan-statement.pdf';
      const filePath = this.file.externalDataDirectory;

      await this.file.writeFile(filePath, fileName, blob, { replace: true });

      // Open the saved PDF file
      this.fileOpener.open(filePath + fileName, 'application/pdf')
        .then(() => console.log('File is opened'))
        .catch(err => console.error('Error opening file', err));
    });
    // pdfMake.createPdf(docDefinition).download('pdf'+'.pdf');
  }

  getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = error => {
        reject(error);
      };

      img.src = url;
    });
  }

}
