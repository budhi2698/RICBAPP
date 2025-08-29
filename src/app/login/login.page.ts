import { Component, OnInit } from '@angular/core';
import { DataService } from '../core/data.service';
import { CallNumber } from '@ionic-native/call-number/ngx';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AUTHENTICATED_USER, AuthService } from '../core/auth.service';
import { AlertController, MenuController, NavController, Platform, ToastController } from '@ionic/angular';
import { Market } from '@ionic-native/market/ngx';
// import { NetworkStatus, PluginListenerHandle, Network, App } from '@capacitor/core';
import { NetworkService } from '../core/network.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  loginForm: FormGroup;
  advertisementImages: [];
  status: string;
  message: string;
  css: string;
  cidNo: string;
  isLogin:boolean=true;
  isTypePassword: boolean = true;

  constructor(
    private dataService: DataService,
    private callNumber: CallNumber,
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private navCtrl: NavController,
    private market: Market,
    private networkService: NetworkService
  ) {}

  ngOnInit() {
    this.cidNo = localStorage.getItem('cid');
    this.createForm();
    this.checkAppVersion();
    this.getAdvertisementImages();

    // if(this.networkService.getCurrentNetworkStatus() === 1){
    //   this.status = 'Internet Required!';
    //   this.message = 'No internet connection detected, please connect to internet and try again.';
    //   this.css = 'alert-warning';
    //   this.presentAlert();
    // }
  }

  checkAppVersion(){
    this.dataService.getAppVersion().subscribe((res:any) => {
      const response = res;
      if(response[0].updatestatus === 'Y'){
        const updateStatus = localStorage.getItem('updateStatus');
        if(updateStatus === 'N' || updateStatus === null) {
          this.status = 'Update Available';
          this.message = 'There is an update available. Please update the app.';
          this.updateAlert();
        }
      }
    });
  }

  createForm(){
    this.loginForm = this.formBuilder.group({
      cidNo: [this.cidNo, Validators.required],
      password: ['', Validators.required]
    });

    if(this.cidNo){
      this.loginForm.controls['cidNo'].disable();
    }
    this.loginForm.controls['password'].valid;
  }

  login(){
    // this.navCtrl.navigateForward('/dashboard');
    localStorage.setItem('cid', this.loginForm.get('cidNo').value);

    if(this.loginForm.invalid){
      console.log("if")
      return;
    } else {
      const cidNo = this.loginForm.get('cidNo').value;
      const password = this.loginForm.get('password').value;
      this.dataService.userProfile(cidNo).subscribe((res:any) => {
        const response = res;
        localStorage.setItem("mobile", res[0].mobile)
        localStorage.setItem("name", res[0].name)
        if(response.length > 0){
          this.authService.validateLogin(cidNo, password).subscribe((res:any) => {
            const response = res;
            if(response[0].status !== '1'){
              this.status = 'Login Failed';
              this.message = 'Incorrect username or password. Click on FORGOT PASSWORD to reset your password.';
              this.css = 'alert-warning';
              this.presentAlert();
            } else {
              localStorage.setItem('cid', cidNo);
              this.authService.setItem(AUTHENTICATED_USER, cidNo);
              this.navCtrl.navigateForward('/dashboard');
              this.loginForm.controls['password'].setValue('');
            }
          }),(error => {

            localStorage.setItem('cid', cidNo);
            this.navCtrl.navigateForward('/dashboard');
            console.error(error);
            this.status = 'Error';
            this.message = 'Error occurred during validation with server';
            this.css = 'alert-error';
            this.presentAlert();
          });

        }else{
          localStorage.setItem('cid', cidNo);
          this.navCtrl.navigateForward('/dashboard');
          this.status = 'Warning'
          this.message = 'Your are not a registered user. Please register by clicking on NEW USER? SIGN UP .';
          this.css = 'alert-warning';
          this.presentAlert();
        }

      });
    }

    // const cidNo = this.loginForm.get('cidNo').value;
    // localStorage.setItem('cid', cidNo);
    // this.navCtrl.navigateForward('/dashboard');
  }

  call(){
    this.callNumber.callNumber("1818", true)
    .then(res => console.log('Launched dialer!', res))
    .catch(err => console.log('Error launching dialer', err));
  }

  getAdvertisementImages() {
    this.dataService.getAdvertisementImages().subscribe((response:any) => {
      console.log(response);
      this.advertisementImages = response;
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

  async updateAlert() {
    const alert = await this.alertCtrl.create({
    header: this.status.toUpperCase(),
    message: this.message,
    cssClass: 'alert-success',
    buttons: [
      {
        text: 'OK',
        handler: () => {
          this.market.open('bt.ricb').then(data => {
            localStorage.setItem('updateStatus', 'Y');
          });
        }
      }
    ]
  });
    await alert.present();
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

  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  onSwitchAuthMode(){
    this.isLogin = !this.isLogin;
  }
}
