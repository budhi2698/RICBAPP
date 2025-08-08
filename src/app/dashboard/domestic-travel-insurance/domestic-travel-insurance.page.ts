import { Component, OnInit } from '@angular/core';
import { AlertController, LoadingController, ModalController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { AddPassangerComponent } from './add-passanger/add-passanger.component';
import { DataService } from 'src/app/core/data.service';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-domestic-travel-insurance',
  templateUrl: './domestic-travel-insurance.page.html',
  styleUrls: ['./domestic-travel-insurance.page.scss'],
})
export class DomesticTravelInsurancePage implements OnInit {
   addPassengerToggle:boolean=false;
   vehicleNumber = '';
   OriginDzongkhag:any;
   OriginGewog:any;
   DestinationDzongkhag:any;
   DestinationGewog:any;
   selectedDzongkhagOrigin: any;
   selectedDzongkhagDestination: any;
   vehicleNoSelect:string;
   travelInformation:FormGroup;

   cid:any;
   detailsOfUser:any;
   loading: any;
   status: string;
   message: string;
   css: string;

   selectedDuration;
   today: string;

  constructor( private popoverController: PopoverController,
    private modalCtrl: ModalController,
    private loadingCtrl:LoadingController,
    private dataService:DataService,
    private router:Router,
    private route:ActivatedRoute,
    private alertCtrl: AlertController,) {
      this.today = new Date().toISOString().split('T')[0];
    }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.cid = params['cid'];
    });
    console.log(this.cid)
    this.dataService.getUserProfile(this.cid).subscribe((Response) => {
      console.log(Response);
      this.detailsOfUser = Response;
      this.hideLoader();
    }),((error) => {
      this.status = 'Error';
      this.message = 'Error occurred while trying to fetch data';
      this.css = 'alert-error';
      this.presentAlert();
      this.hideLoader();
    });
    //initialized  of the form
    this.travelInformation = new FormGroup({
      carrierNo: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),
      carrierType: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),
      startDate: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),
      duration: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),
      endDate: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),

      originPlace: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),

      destination: new FormControl(null, {
        updateOn: 'blur',
        validators: [Validators.required]
      }),

    })
    this.getAllDzongkhag();
    // this.getAllGewog();
  }
  //if The On start date changes then end date need to be cleared
  onStartDateChange(){
    this.travelInformation.get('endDate').setValue(null);
  }
  onDzongkhagChangeOrigin(event: any) {
    this.selectedDzongkhagOrigin = event.detail.value;
    console.log(this.selectedDzongkhagOrigin);
    this.getAllGewog("origin");
  }
  onDzongkhagChangeDestination(event: any){
    this.selectedDzongkhagDestination = event.detail.value;
    console.log(this.selectedDzongkhagDestination);
    this.getAllGewog("Destination");
  }
  //getting dzongkhag
  getAllDzongkhag() {
    this.dataService.getAllDzongkhag().subscribe(response => {
      console.log('dzongkhag', response);
      this.OriginDzongkhag = response
      this.DestinationDzongkhag = response
    });
  }
  //getting gewog
  getAllGewog(value:string){
    if(value == "origin"){
      this.dataService.getGewogById(this.selectedDzongkhagOrigin).subscribe(response => {
        console.log('dzongkhag', response);
        this.OriginGewog = response
      });
    } else if(value == "Destination"){
      this.dataService.getGewogById(this.selectedDzongkhagDestination).subscribe(response => {
        console.log('dzongkhag', response);
        this.DestinationGewog = response
      });
    }

  }
  //popOver
  async openPopover(ev: any) {
    const popover = await this.popoverController.create({
      component: PopoverPage,
      event: ev,
      translucent: true,
      mode: 'ios',
      showBackdrop: false
    });
    return await popover.present();
  }

  // onVehicleNumberChanges(event: Event) {
  //   const input = event.target as HTMLInputElement;
  //   const inputValue = input.value.toUpperCase();

  //   if (inputValue.length <= 2) {
  //     input.value = inputValue.replace(/[^BP]/g, '');
  //   } else if (inputValue.length <= 4) {
  //     input.value = inputValue.replace(/[^BP][^T]/g, '');
  //   } else if (inputValue.length <= 6) {
  //     input.value = inputValue.replace(/[^BP][^T][^0-9]/g, '');
  //   }

  //   this.vehicleNumber = input.value;

  // }

  onVehicleNumberChange(){
    const hyphenPositions = [1];
    let hyphenAdded = false;

    const inputField = document.getElementById("input") as HTMLInputElement;
    const errorMsg = document.querySelector('#error-msg');
     // Pattern for vehicle number as "BP-1-A8889"
    const pattern = /^[1-5]{1}-[A-Z]{1}[0-9]{4}$/;

    if (pattern.test(this.vehicleNumber)) {
      // Valid vehicle number
      console.log('Valid vehicle number');
      errorMsg.innerHTML = '';
    } else {
      // Invalid vehicle number
      console.log('Invalid vehicle number');
      errorMsg.innerHTML = 'Invalid input format. Please enter a valid value.';
    }

    for (const position of hyphenPositions) {
      if (this.vehicleNumber.length === position && !hyphenAdded) {
        this.vehicleNumber += '-';
        hyphenAdded = true;
        break;
      }
    }
  }

  async openModal() {
    const modal = await this.modalCtrl.create({
      component: AddPassangerComponent,
    }).then(modalE1 => {
      modalE1.present();
      return modalE1.onDidDismiss();
    }).then(data =>{
      console.log(data);
      if (data.role === 'confirm'){
        this.loadingCtrl
        .create({message:'booking place...'})
        .then(loadingE1 =>{
          loadingE1.present();
          // .subscribe(()=>{
          //   loadingE1.dismiss();
          // });
          loadingE1.dismiss();
        });
      }
    })
  }
  // JourneyFromDzongkhag:any;
  JourneyFromGewog:any;
  // JourneyToDzongkhag:any;
  JourneyToGewog:any;
  onFormSubmit(){
    // carrierNo
    const vehicleNoInputValue = this.travelInformation.get('carrierNo').value || '';
    const concatenatedValue = this.vehicleNoSelect + vehicleNoInputValue;
    this.travelInformation.get('carrierNo').setValue(concatenatedValue, { emitEvent: false });

    // originPlace
    const originPlace = this.travelInformation.get('originPlace').value || '';
    const concatenatedOriginPlace = this.selectedDzongkhagOrigin + this.JourneyFromGewog + originPlace;
    this.travelInformation.get('originPlace').setValue(concatenatedOriginPlace, { emitEvent: false });

    // destination
    const destination = this.travelInformation.get('destination').value || '';
    const concatenatedDestination = this.selectedDzongkhagDestination + this.JourneyFromGewog + destination;
    this.travelInformation.get('destination').setValue(concatenatedDestination, { emitEvent: false });
    let navigationExtras: NavigationExtras = {
      queryParams: {
        travelInformation: JSON.stringify(this.travelInformation.value),
      }
    };
    console.log(this.travelInformation.value)
    this.router.navigate(['/addTraveler'], navigationExtras);
  }


  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 4000);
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

  updateEndDate(event) {
    const startDate = new Date(this.travelInformation.get('startDate').value);
    const updatedDuration = event.target.value; // Assuming event.target.value is in days
    console.log(event.target.value)
    if (!isNaN(startDate.getTime()) && !isNaN(updatedDuration)) {
      const durationMilliseconds = updatedDuration * 24 * 60 * 60 * 1000; // Convert duration to milliseconds
      const endDate = new Date(startDate.getTime() + durationMilliseconds);

      this.travelInformation.get('endDate').setValue(endDate.toISOString().substr(0, 10));
    }
  }

  clear(){
    localStorage.removeItem('passengerList');
    localStorage.removeItem('domesticTravelTotal');
  }

}
