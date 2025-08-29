import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, NavController, PopoverController } from '@ionic/angular';
import { DataService } from 'src/app/core/data.service';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { REPORT_URL } from 'src/app/app.constants';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PopoverPage } from 'src/app/component/popover/popover.page';

@Component({
  selector: 'app-create-new-customer',
  templateUrl: './create-new-customer.page.html',
  styleUrls: ['./create-new-customer.page.scss'],
})
export class CreateNewCustomerPage implements OnInit {
  cidNo:any;
  loading: any;
  name:any;
  dob:any;
  address:any;
  users: any;
  status: string;
  message: string;
  css: string;
  mobile:any;
  email:any;
  titles: any[] = [];
  mstatus: any[] = [];
  contactType: any[] = [];
  fname: any;
  mname: any;
  lname: any;
  title: any;
  gender: any;
  marital: any;
  contact_type: any;
  perAddress: any;
  preAddress: any;
  custForm: FormGroup;
  isSubmitted = false;
  policyNumbers: [];
  remitterCid:any;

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
    this.cidNo= sessionStorage.getItem('cid');
    this.remitterCid = sessionStorage.getItem('remitterCid');
    this.getUserProfile();
    this.createForm();

  }

  getUserProfile(){
    this.presentLoading();
    this.dataService.getUserProfile(this.cidNo).subscribe((response:any) => {
      console.log(response);
      this.users = response;
      console.log(this.users)
      this.name = response[0].name;
      this.mobile = response[0].mobile;
      this.email = response[0].email;
    });
    this.getTitle();
    this.getMstatus();
    this.getContactType();
  }

  get errorControl() {
    return this.custForm.controls;
  }

  createForm() {
    this.custForm = this.formBuilder.group({
      title: ['', Validators.required],
      // fname: ['', Validators.required],
      // mname: [''],
      // lname: [''],
      dob: ['', Validators.required],
      gender: ['', Validators.required],
      marital: ['', Validators.required],
      contact_type: ['', Validators.required],
      perAddress: ['', Validators.required],
      preAddress: ['', Validators.required],
    });
  }
  getTitle(){
    this.dataService.getTitle().subscribe((res:any) => {
      this.titles = res;

    });
  }
  getMstatus(){
    this.dataService.getMstatus().subscribe((res:any) => {
      this.mstatus = res;
    });
  }
  getContactType(){
    this.dataService.getContactType().subscribe((res:any) => {
      this.contactType = res;
    });
  }

 submit(name: string, mobile: string, email: string): boolean {
    this.isSubmitted = true;
    if (!this.custForm.valid) {
        console.log('Please provide all the required values!');
        return false;
    } else {
        const data = {
            cid: this.cidNo,
            name: name,
            dob: this.dob,
            mobile: mobile,
            email: email,
            fname: this.fname,
            mname: this.mname,
            lname: this.lname,
            gender: this.gender,
            marital: this.marital,
            contact_type: this.contact_type,
            perAddress: this.perAddress,
            preAddress: this.preAddress,
            title: this.title
        };

        console.log(this.cidNo);
        console.log(name);
        console.log(this.dob);
        console.log(mobile);
        console.log(email);
        console.log(this.address);

        this.presentLoading();

        this.http.post('http://apps.ricb.com.bt/MyRICBapi/createNewCustomer.php', JSON.stringify(data), {})
            .subscribe((response: any) => {
                console.log(response);
                this.message = 'Registration successful';
                this.css = 'alert-success';
                this.status = 'Success';
                this.presentAlertCust();
                this.hideLoader();
            });

        return true; // Added explicit return for success case
    }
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

async presentAlertCust() {
  const alert = await this.alertCtrl.create({
  header: this.status.toUpperCase(),
  message: this.message,
  cssClass: this.css,
  buttons: [
    {
      text: 'Ok',
      handler: () => {
        this.presentLoading();
        this.dataService.getOtipCustomerDetail(this.cidNo).subscribe((response:any) => {
        console.log(response);
        this.policyNumbers = response.data;
        const res = JSON.parse(response.data);
        this.hideLoader();

        let navigationExtras: NavigationExtras = {
            queryParams: {
              param: this.policyNumbers,
              cid: this.cidNo,
              type: 'otip',
              remitterCid: this.remitterCid
            }
          };
          this.router.navigate(['/dashboard/overseas-travel-insurance'], navigationExtras);
      }),(error => {
        console.error(error);
        this.hideLoader();
        this.status = 'Error';
        this.message = 'Problem occurred while fetching data. Please try again later';
        this.css = 'alert-error';
        this.presentAlert();
      });
      }
    },
  ],
});
  await alert.present();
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

}
