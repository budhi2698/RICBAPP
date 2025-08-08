import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, AnimationController, IonModal, LoadingController, ModalController } from '@ionic/angular';
import { DataService } from 'src/app/core/data.service';

import { jsPDF } from 'jspdf';


@Component({
  selector: 'app-add-pligrims',
  templateUrl: './add-pligrims.component.html',
  styleUrls: ['./add-pligrims.component.scss'],
})
export class AddPligrimsComponent  implements OnInit {
  name!: string;
  @ViewChild('f') form!: NgForm;
  passengerList:any=[]
  totalSum:number=0;
  valueEmptyOrNotToggle:boolean=true
  isMinorOrNot:boolean;
  sumInsured:number;

  status: string;
  message: string;
  css: string;
  loading: any;
  policyNo: string;
  remitterCid: string;

  amountToPay: number;
  departmentCode = '2';

  nyekorDetails:any[]=[]

  editData:any;

  @ViewChild('modals') modalRef: IonModal;
  today: string;

  constructor(private modalCtrl: ModalController,
    private animationCtrl: AnimationController,
    private activatedRoute:ActivatedRoute,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private dataService:DataService,
    private router: Router) {
      this.today = new Date().toISOString().split('T')[0];
    }

  enterAnimation = (baseEl: HTMLElement) => {
    const root = baseEl.shadowRoot;

    const backdropAnimation = this.animationCtrl
      .create()
      .addElement(root.querySelector('ion-backdrop')!)
      .fromTo('opacity', '0.01', 'var(--backdrop-opacity)');

    const wrapperAnimation = this.animationCtrl
      .create()
      .addElement(root.querySelector('.modal-wrapper')!)
      .keyframes([
        { offset: 0, opacity: '0', transform: 'scale(0)' },
        { offset: 1, opacity: '0.99', transform: 'scale(1)' },
      ]);

    return this.animationCtrl
      .create()
      .addElement(baseEl)
      .easing('ease-out')
      .duration(700)
      .addAnimation([backdropAnimation, wrapperAnimation]);
  };

  leaveAnimation = (baseEl: HTMLElement) => {
    return this.enterAnimation(baseEl).direction('reverse');
  };
  duration:number
  ngOnInit() {
    this.getLocalStorage();
    console.log(this.passengerList)
    if(localStorage.getItem('nyekorTotal')){
      const storedValue = localStorage.getItem('nyekorTotal');
      this.amountToPay =  parseInt(storedValue, 10);
    } else {
      this.amountToPay = 0
    }
    this.activatedRoute.queryParams.subscribe(params => {
      this.duration = parseInt(params['duration'], 10);
      console.log('duration ' + this.duration);
      this.nyekorDetails = JSON.parse(params['nekorDetails']);
      console.log(this.nyekorDetails, "dfssss")
      switch (this.duration) {
        case 7: {
          this.sumInsured = 392;
          break;
        }
        case 14: {
          this.sumInsured = 588;
          break;
        }
        case 21: {
          this.sumInsured = 783;
          break;
        }
        case 30: {
          this.sumInsured = 979;
          break;
        }
        case 60: {
          this.sumInsured = 1175;
          break;
        }
        case 90: {
          this.sumInsured = 1371;
          break;
        }
        case 120: {
          this.sumInsured = 1566;
          break;
        }
        case 150: {
          this.sumInsured = 1762;
          break;
        }
        case 180: {
          this.sumInsured = 1958;
          break;
        }
        default: {
          this.sumInsured = null;
          break;
        }
      }
      console.log(this.sumInsured);
    });
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }


  confirm() {
    if(!this.form.valid){
      return;
    }
    else{
      // cid:this.form.value['cid'];
      // fullName:this.form.value['fullName'];
      // phone:this.form.value['phone'];
      // dob:this.form.value['dob'];
      // nominee:this.form.value['nominee'];
      // relation:this.form.value['relation'];
      // sumInsured:this.form.value['sumInsured'];
      this.valueEmptyOrNotToggle=false
      this.form.value['sumInsured'] = this.sumInsured
      this.passengerList.push(this.form.value)
      this.nyekorDetails['customers'] = this.passengerList
      console.log(this.nyekorDetails + "policy")
      this.amountToPay = this.sumInsured * this.passengerList.length;
      this.form.reset();
      this.setLocalStorage()
    }
    this.isMinorOrNot = false;
      console.log(this.form.value)

      console.log(this.passengerList)
  }
  removePassenger(cid:any){
    this.passengerList.splice(cid)
    this.amountToPay -= this.sumInsured;
    this.setLocalStorage()
  }

  setLocalStorage(){
    const serializedObject = JSON.stringify(this.passengerList);
    localStorage.setItem('passengerListNyekor', serializedObject)
    localStorage.setItem('nyekorTotal', this.amountToPay.toString());
  }

  getLocalStorage(){
    const serializedObject = localStorage.getItem('passengerListNyekor');
    if (serializedObject) {
      this.valueEmptyOrNotToggle=false
    this.passengerList = JSON.parse(serializedObject);
      console.log(this.passengerList);
    }
  }

  edit(cid:any, index:any){
    console.log(cid)
    this.modalRef.present();
    this.editData = this.passengerList[index];
    console.log(this.editData)
    setTimeout(() => {
    this.removePassenger(index)
    }, 2000);
  }

  back(){
  this.modalCtrl.dismiss(
      {
        bookingData: {
        cid: this.form.value['cid'],
        fullName: this.form.value['fullName'],
        phone: this.form.value['phone']
       }
      },
      'confirm'
      );
  }
  isMinorFunction(event:any){
    this.isMinorOrNot = event.detail.checked;
    console.log(this.isMinorOrNot)
  }

  //for payment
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

  //confirmationAlert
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

  //processPayment
  processPayment() {
    console.log("hitting the process payment")
    // this.presentLoading();
    this.dataService.sendNyekorEmail();
    const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);
    this.dataService.postPayment('11202005475', "amitsharma", this.departmentCode, this.policyNo, 1, orderNo, '123')
      .subscribe(
        (Response: any) => {
          const response = Response
          console.log(JSON.stringify(response.status) + "response")
          if (response.status === 1) {
            // this.dataService.sendARRequest(this.amountToPay)
            console.log("htting second")
            this.dataService.sendARRequest(1)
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
                        amount: 1,
                        type: 'nyekor',
                        product: "DTI",
                        DomesticTravelInfo:JSON.stringify(this.nyekorDetails)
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

  //hideLoader
  hideLoader() {
  setTimeout(() => {
    this.loadingCtrl.dismiss();
  }, 1000);
  }

  //handelError
  private handleError(error: any) {
    this.status = 'Error';
    this.message = 'Problem occurred while processing payment. Please check your internet connection and try again';
    this.css = 'alert-error';
    this.presentAlert();
  }

  async presentAlert() {
    const alert = await this.alertCtrl.create({
      header: 'Alert',
      subHeader: 'https:RICB.bt',
      message: 'You are not registered with us. please click to above link to register',
      buttons: ['OK'],
    });

    await alert.present();
  }

  generatePDFAndSendEmail() {
    const pdf = new jsPDF({
      format: 'a4',       // Set the page format to A4
      orientation: 'portrait',  // Set the page orientation (portrait or landscape)
      unit: 'pt',         // Set the measurement unit to millimeters

    });

    const content = document.getElementById('pdfContent');

    pdf.html(content, {
      callback: (pdf) => {
        // Generate Blob from PDF
        const pdfBlob = pdf.output('blob');

        // Send email with PDF attachment
        this.sendEmailWithPDF(pdfBlob);
      }
    });
  }

  sendEmailWithPDF(pdfBlob: Blob) {
    const to = 'sethsharma38@gmail.com';
    const subject = 'Report PDF';
    const body = 'Please find the attached report PDF.';

    // Send email with PDF attachment
    this.dataService.sendEmail(to, subject, body, pdfBlob).subscribe(
      response => {
        console.log('Email sent and PDF uploaded:', response);
        // Handle success here
      },
      error => {
        console.error('Failed to send email and upload PDF:', error);
        // Handle error here
      }
    );
  }
}
