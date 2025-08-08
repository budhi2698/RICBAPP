import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-update-customer-dob',
  templateUrl: './update-customer-dob.page.html',
  styleUrls: ['./update-customer-dob.page.scss'],
})
export class UpdateCustomerDobPage implements OnInit {
  cidNo:any;
  message: string;
  css: string;
  loading: any;
  dob:any;
  status: string;

  constructor(
    private navCtrl: NavController,
    private popoverController: PopoverController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private route: ActivatedRoute,
    private dataService: DataService,
    private router: Router,
    private http: HttpClient,
    private formBuilder: FormBuilder,
  ) { }

  ngOnInit() {
   this.cidNo= sessionStorage.getItem('cidNo');
  }
  updateDob(){
    const data= {
      cid: this.cidNo,
      dob: this.dob,
     };
     this.presentLoading();
     this.http.post('http://apps.ricb.com.bt/MyRICBapi/updatedob.php', JSON.stringify(data),{}).subscribe((response: any) => {
     console.log(response);
});
    this.message = 'Date of Birth Updated';
    this.css = 'alert-success';
    this.status = 'Success';
    this.presentAlert();
    this.router.navigate(['/dashboard/general-insurance-type']);
    this.hideLoader();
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
back() {
  //this.navCtrl.navigateForward('/dashboard');
  let navigationExtras: NavigationExtras = {
    queryParams: {
      cid: this.cidNo,
    }
  };
  this.router.navigate(['/dashboard/general-insurance-type'], navigationExtras);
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

}
