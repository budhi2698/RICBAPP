import { Component, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, NgForm, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActionSheetController, AlertController, IonContent, IonSlides, ModalController, NavController, ToastController } from '@ionic/angular';
import { DataService } from '../core/data.service';
import { OtpModalComponent } from '../component/otp-modal/otp-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.page.html',
  styleUrls: ['./sign-up.page.scss'],
})
export class SignUpPage implements OnInit {
  registrationForm: FormGroup;
  status: string;
  message: string;
  css: string;

  load:boolean = false;

  otpReturnedFromBacked:any
  constructor(
    private navCtrl: NavController,
    private formBuilder: FormBuilder,
    private dataService: DataService,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private router:Router
  ) { }

  ngOnInit() {
    this.createForm();
  }

  createForm() {
  this.registrationForm = this.formBuilder.group({
    name: ['', Validators.required],
    password: ['', [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(4),
      Validators.pattern(/^[0-9]{4}$/) // Exactly 4 digits only
    ]],
    mobileNo: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(8),
      Validators.pattern(/^[0-9]{8}$/)
    ]],
    email: ['', [Validators.required, Validators.email]],
    cidNo: ['', Validators.required],
    otp: ['', Validators.required]
  });
}

  sendOtp(){
    this.load = true;
    const userData = {
      name:  this.registrationForm.get('name').value,
      gender: "",
      cid: this.registrationForm.get('cidNo').value,
      mobile: this.registrationForm.get('mobileNo').value,
      email: this.registrationForm.get('email').value,
      password: this.registrationForm.get('password').value,
      otpThrough: this.registrationForm.get('otp').value,
      status: "1"
    };
    this.dataService.sendMethodForOTP(this.registrationForm.get('otp').value, userData).subscribe((response)=>{
      this.load = false;
      console.log(response)
      if(response['responseData'] === "User already exists"){
        this.userAlreadyExits();
      }else{
        this.otpReturnedFromBacked = response['responseData']
        this.showOTPAlert();
      }

    })
  }
  async showOTPAlert() {

    console.log("otp trigerred")
    const alert = await this.alertCtrl.create({
      header: 'OTP Confirmation',
      inputs: [
        {
          name: 'otp',
          type : 'number',
          placeholder: 'Enter OTP code here'
        }
      ],
      buttons: [
        {
          text: 'Confirm',
          role: 'submit',
          handler: data => {

            if(data.otp === this.otpReturnedFromBacked){
              const userData = {
                name:  this.registrationForm.get('name').value,
                gender: "",
                cid: this.registrationForm.get('cidNo').value,
                mobile: this.registrationForm.get('mobileNo').value,
                email: this.registrationForm.get('email').value,
                password: this.registrationForm.get('password').value,
                otpThrough: this.registrationForm.get('otp').value,
                status: "1"
              };
              console.log(JSON.stringify(userData)+ 'dasdasdasd')
              const uname = this.registrationForm.get('name').value;
              const password = this.registrationForm.get('password').value;
              const mobileNo = this.registrationForm.get('mobileNo').value;
              const email = this.registrationForm.get('email').value;
              const cidNo = this.registrationForm.get('cidNo').value;
              const otp = Math.floor(100000 + Math.random() * 900000);
              this.dataService.postUserRegistration(userData).subscribe((res:any) => {
              console.log(res)
              sessionStorage.setItem('cid', this.registrationForm.get('cidNo').value);
              localStorage.setItem('cid', this.registrationForm.get('cidNo').value )
              localStorage.setItem('cid', cidNo);
              this.router.navigate(['/dashboard'])
              })
            }else{
              this.otpWrong();
            }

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

  async otpWrong() {
    const alert = await this.alertCtrl.create({
      header: 'Alert',
      subHeader: 'OTP is Wrong',
      message: 'Please check your email or sms',
      buttons: ['OK'],
    });

    await alert.present();
  }

  async userAlreadyExits() {
    const alert = await this.alertCtrl.create({
      header: 'Alert',
      message: 'User already exists',
      buttons: ['OK'],
    });

    await alert.present();
  }


  onSubmit() {
   if (this.registrationForm.invalid) {
      return;
   } else {
    const userData = {
      name:  this.registrationForm.get('name').value,
      gender: "",
      cid: this.registrationForm.get('cidNo').value,
      mobile: this.registrationForm.get('mobileNo').value,
      email: this.registrationForm.get('email').value,
      password: this.registrationForm.get('password').value,
      otpThrough: this.registrationForm.get('otp').value
    };
    console.log(JSON.stringify(userData)+ 'dasdasdasd')
    const uname = this.registrationForm.get('name').value;
    const password = this.registrationForm.get('password').value;
    const mobileNo = this.registrationForm.get('mobileNo').value;
    const email = this.registrationForm.get('email').value;
    const cidNo = this.registrationForm.get('cidNo').value;
    const otp = Math.floor(100000 + Math.random() * 900000);
    this.dataService.postUserRegistration(userData).subscribe((res:any) => {
      console.log(res);
      const response = res;
      const status = response[0].status;
      if(status === '1') {
        let smsContent = 'Dear user, your RICB Pay user registration OTP is '+otp+'. Please do not share your OTP.';
        this.dataService.sendSMS(smsContent, mobileNo).subscribe(response => {
          this.showModal();
          console.log(response + 'sendsms')
        });
      } else if(status === '2') {
        this.message = 'CID or Mobile number already registered';
        this.css = 'alert-warning';
        this.status = 'Warning';
        this.presentAlert();
        this.registrationForm.reset();
      } else {
        this.message = 'User registration failed, please try again later';
        this.css = 'alert-error';
        this.status = 'Error';
        this.presentAlert();
      }
    }),(error => {
      console.error(error);
      this.message = 'User registration failed, please try again later';
      this.css = 'alert-error';
      this.status = 'Error';
      this.presentAlert();
    });
   }
  }

  back(){
    this.navCtrl.navigateForward('/login');
  }

  async showToast() {
    const toast = await this.toastCtrl.create({
      message: this.message,
      duration: 3000,
      position: 'bottom',
      color: this.css
    });
    toast.onDidDismiss();
    toast.present();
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

  async showModal() {
    console.log('show modal hitting')
    const cidNo = this.registrationForm.get('cidNo').value;
    const modal = await this.modalCtrl.create({
      component: OtpModalComponent,
      swipeToClose: true,
      presentingElement: await this.modalCtrl.getTop(),
      componentProps: {
        cid: cidNo
      }
    });
    modal.onDidDismiss().then((dataReturned) => {
      if(dataReturned.data.status === 'VALID') {
        this.message = 'User registration successful';
        this.css = 'alert-success';
        this.status = 'Success';
        this.presentAlert();
        this.navCtrl.navigateForward('/login');
      } else {
        this.message = 'Invalid OTP, please register again';
        this.css = 'alert-error';
        this.status = 'Error';
        this.presentAlert();
      }
      this.registrationForm.reset();
    });
    return await modal.present();
  }

  // convenience getter for easy access to form fields
  get f() { return this.registrationForm.controls; }
}
