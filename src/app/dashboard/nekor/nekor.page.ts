import { Component, OnInit, ViewChild } from '@angular/core';
import { AlertController, LoadingController, ModalController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { AddPassangerComponent } from '../domestic-travel-insurance/add-passanger/add-passanger.component';
import { FormGroup, NgForm } from '@angular/forms';
import { NavigationExtras, Router } from '@angular/router';
import { NekorDetails } from 'src/app/core/DTIModel';
import { DataService } from 'src/app/core/data.service';

@Component({
  selector: 'app-nekor',
  templateUrl: './nekor.page.html',
  styleUrls: ['./nekor.page.scss'],
})
export class NekorPage implements OnInit {
    addPassengerToggle:boolean=false;
    tourOperatorRegistered!:boolean;
    IfPlaceIsAdded:boolean=false;
    passengerList:any=[]
    placeAddedList:any=[]
    @ViewChild('f') form!:NgForm;
    @ViewChild('pilgrimDetails') pilgrimForm!: NgForm;
    @ViewChild('PlaceForm') PlaceForm!:NgForm;
    ifPlaceOfVisitIsOthers:boolean=false;
    ifPlaceOfVisitIsBhutan:boolean=false;

    nekorDetails: NekorDetails;
    destination:string;
    originPlace:string;
    startDate: string;
    endDate: string;
    duration:number;
    carrierType:string;

    loading: any;

    TPNNumber:any;

    operatorDetails:any;
    today: string;
    allFieldsValid: boolean = false;
  constructor( private popoverController: PopoverController,private alertController: AlertController,
    private modalCtrl: ModalController, private loadingCtrl:LoadingController, private router:Router, private dataService:DataService) {
      this.today = new Date().toISOString().split('T')[0];
    }

    checkValidity(): void {
      // Check validity of each field
      this.allFieldsValid = !!this.destination; // Add more conditions for other fields as needed
    }

  ngOnInit() {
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
  addPassenger(){
    if(this.addPassengerToggle === false){
      this.addPassengerToggle = true;
    }else{
      this.addPassengerToggle = false;
    }
  }
  message = 'This modal example uses the modalController to present and dismiss modals.';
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
          const resData = data.data.bookingData;
          console.log(resData)
          this.passengerList.push(resData)
          this.addPassengerToggle=true
          // .subscribe(()=>{
          //   loadingE1.dismiss();
          // });
          loadingE1.dismiss();
        });
      }
    })
    console.log(this.addPassenger)
  }

  removePassenger(cid:any){
    this.passengerList.splice(cid)
  }
  searchTourOperator(){
    this.presentLoading();
    this.dataService.getNyekorDetailsUsingTpnNo(this.TPNNumber).subscribe((Response)=>{
      console.log(Response)
      this.operatorDetails = Response;
      if(JSON.parse(JSON.stringify(Response)).length > 0 ){
        this.hideLoader();
        this.tourOperatorRegistered = true;
      }else{
        this.hideLoader();
        this.presentAlert();
      }
    }, (Error)=>{
      console.log(Error)
      this.tourOperatorRegistered = false;
      this.hideLoader();
      this.presentAlert();
    })
  }
  async presentAlert() {
    const alert = await this.alertController.create({
      header: 'Alert',
      subHeader: 'https:RICB.bt',
      message: 'You are not registered with us. please click to above link to register',
      buttons: ['OK'],
    });

    await alert.present();
  }

  //show loading
  presentLoading() {
    this.loading = this.loadingCtrl.create({
      message: 'Please wait, loading details',
      spinner: 'bubbles'
    }).then((res) => {
      res.present();
      res.onDidDismiss().then((dis) => {});
    });
  }
  //hide loader
  hideLoader() {
    setTimeout(() => {
      this.loadingCtrl.dismiss();
    }, 2000);
  }


  addPlaceToVisit(){
    console.log(this.PlaceForm.value['placeName'])
    let nameOfPlace=''
    this.placeAddedList.push(nameOfPlace=this.PlaceForm.value['placeName'])
    this.IfPlaceIsAdded = true
    this.PlaceForm.reset()
  }
  removePlace(name:any){
    console.log(name)
    this.placeAddedList.splice(name.placeName)
  }

  onPlaceOfVisitChange(event: any) {
    if (event.target.value === 'Bhutan') {
      this.ifPlaceOfVisitIsBhutan = true;
      this.ifPlaceOfVisitIsOthers = false;
    } else if (event.target.value === 'Others') {
      this.ifPlaceOfVisitIsBhutan = false;
      this.ifPlaceOfVisitIsOthers = true;
    }
  }

  calculateDuration() {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    // Calculate the duration in milliseconds
    const duration = end.getTime() - start.getTime();

    // Convert milliseconds to days
    const thresholds = [7, 14, 21, 30, 60, 90, 120, 150, 180];
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));

    for (const threshold of thresholds) {
      if (days <= threshold) {
        days = threshold;
        break;
      }
    }

    this.nekorDetails = {
      destination: this.destination,
      originPlace: this.originPlace,
      startDate: this.startDate,
      endDate: this.endDate,
      duration: this.duration,
      carrierType: this.carrierType
    };

    // this.nekorDetails.push(newNekorDetails);
    console.log(this.nekorDetails)
    let navigationExtras: NavigationExtras = {
      queryParams: {
        duration: days,
        nekorDetails: JSON.stringify(this.nekorDetails)
      }
    };
    this.router.navigate(['/addPilgrim'], navigationExtras)
    console.log('Duration in days:', days);
  }

  updateDuration() {
    console.log("trigerred")
    if (this.startDate && this.endDate) {
        const startDateObj = new Date(this.startDate);
        const endDateObj = new Date(this.endDate);
        const timeDiff = endDateObj.getTime() - startDateObj.getTime();
        this.duration = Math.ceil(timeDiff / (1000 * 3600 * 24));
        console.log(this.duration)
    } else {
        this.duration = null;
    }
  }

  clear(){
    localStorage.removeItem('passengerListNyekor')
    localStorage.removeItem('nyekorTotal');
  }

}

