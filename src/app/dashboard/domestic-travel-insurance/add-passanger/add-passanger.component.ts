import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, NgForm } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, AnimationController, IonModal, LoadingController, ModalController } from '@ionic/angular';
import { DataService } from 'src/app/core/data.service';

import { jsPDF } from 'jspdf';

interface passengerDetails{
  cid:number;
  fullName:string;
  phoneNo:string;
}
@Component({
  selector: 'app-add-passanger',
  templateUrl: './add-passanger.component.html',
  styleUrls: ['./add-passanger.component.scss'],
})
export class AddPassangerComponent  implements OnInit {

  name!: string;
  @ViewChild('f') form!:NgForm;
  passengerList:any=[]
  totalSum:number=0;
  valueEmptyOrNotToggle:boolean=true
  isMinorOrNot:boolean;
  travelInformation:any[]=[];
  receivedData:any;
  selectedSumInsured: any;
  individualPremium: number = 15;

  amountToPay:number=1
  status:string
  message:string
  css:string
  policyNo:string
  departmentCode = '2';
  remitterCid: string;

  editData:any;

  @ViewChild('modals') modalRef: IonModal;
  today: string;
  constructor(
    private modalCtrl: ModalController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private animationCtrl: AnimationController,
    private dataService:DataService,
    private router: Router,
    private activatedRoute:ActivatedRoute) {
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
  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(params => {
      if (params && params['travelInformation']) {
        this.travelInformation = JSON.parse(params['travelInformation']);
        console.log('Received Data:', this.travelInformation);
    this.getLocalStorage();
    console.log(this.passengerList)

      }
    });
    if(localStorage.getItem('domesticTravelTotal')){
      const storedValue = localStorage.getItem('domesticTravelTotal');
      this.totalSum =  parseInt(storedValue, 10);
    } else {
      this.totalSum = 0
    }
  }

  updateIndividualPremium() {
    console.log(this.selectedSumInsured)
    if (this.selectedSumInsured == "Nu. 30,000") {
      this.individualPremium = 15;
    } else if (this.selectedSumInsured == "Nu. 50,000") {
      this.individualPremium = 25;
    } else if (this.selectedSumInsured == "Nu. 100,000") {
      this.individualPremium = 50;
    } else {
    }
  }

  editUpdateIndividualPremium(selectedSumInsured) {
    console.log(selectedSumInsured)
    if (selectedSumInsured == "Nu. 30,000") {
      this.individualPremium = 15;
    } else if (selectedSumInsured == "Nu. 50,000") {
      this.individualPremium = 25;
    } else if (selectedSumInsured == "Nu. 100,000") {
      this.individualPremium = 50;
    } else {
    }
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm() {
    if(!this.form.valid){
      return;
    }
    else{
      this.valueEmptyOrNotToggle=false
      this.passengerList.push(this.form.value)
      this.travelInformation['customers'] = this.passengerList
      this.totalSum += parseInt(this.form.value['individualPremium']);
      this.form.reset();
      console.log(this.travelInformation)
      this.setLocalStorage()
    }
    this.isMinorOrNot = false;
  }

  removePassenger(cid:any){
    const passenger = this.passengerList[cid];
    const removedSumInsured = passenger.individualPremium;
    this.passengerList.splice(cid, 1);
    this.totalSum -= removedSumInsured;
    this.setLocalStorage()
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

  setLocalStorage(){
    const serializedObject = JSON.stringify(this.passengerList);
    localStorage.setItem('passengerList', serializedObject)
    localStorage.setItem('domesticTravelTotal', this.totalSum.toString());
  }

  getLocalStorage(){
    const serializedObject = localStorage.getItem('passengerList');
    if (serializedObject) {
      this.valueEmptyOrNotToggle=false
    this.passengerList = JSON.parse(serializedObject);
      console.log(this.passengerList);
    }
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
    console.log(JSON.stringify(this.travelInformation) + 'travel information')
    console.log("hitting the process payment")
    this.dataService.sendDTIReport();
    // this.presentLoading();
    const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);
    this.dataService.postPayment('11501000319', "amitsharma", this.departmentCode, this.policyNo, this.amountToPay, orderNo, '123')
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
                        type: 'DTI',
                        product: "DTI",
                        DomesticTravelInfo:JSON.stringify(this.travelInformation)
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
      format: 'a4',
      orientation: 'portrait',
      unit: 'pt',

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
