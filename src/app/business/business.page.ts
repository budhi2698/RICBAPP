import { Component, OnInit } from '@angular/core';
import { CallNumber } from '@ionic-native/call-number/ngx';
import { AlertController, LoadingController, NavController } from '@ionic/angular';
import { DataService } from '../core/data.service';
import { NavigationExtras, Router } from '@angular/router';

@Component({
  selector: 'app-business',
  templateUrl: './business.page.html',
  styleUrls: ['./business.page.scss'],
})
export class BusinessPage implements OnInit {
  loading: any;
  status: string;
  css: string;
  message: string;
  detailsFlag: boolean = false;
  businessFlag: boolean = false;

  businessData: any[];

  constructor(
    private navCtrl: NavController,
    private callNumber: CallNumber,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private dataService: DataService,
    private router: Router
  ) { }

  ngOnInit() {
    this.getLineOfBusinesses();
    this.hideLoader();
    this.businessFlag = true;
    this.detailsFlag = false;
  }

  getLineOfBusinesses(){
    this.presentLoading();

    this.dataService.getLineOfBusinesses().subscribe((res:any) => {
      let response = res;
      if(response === '') {
        this.status = 'Warning';
        this.message = 'No data available';
        this.css = 'alert-warning';
        this.presentAlert();
      } else {
        this.businessData = response;
      }
    }),((error) => {
      this.status = 'Error';
      this.message = 'Failed to load details, please try again later';
      this.css = 'alert-error';
      this.presentAlert();
    });
  }

  getBusinessDetailById(id, name){
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: id,
        title: name
      }
    };
    this.router.navigate(['/business-detail'], navigationExtras);
  }

  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }

  call(){
    this.callNumber.callNumber("1818", true)
    .then(res => console.log('Launched dialer!', res))
    .catch(err => console.log('Error launching dialer', err));
  }

  back() {
    this.navCtrl.navigateForward('/login');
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
}
