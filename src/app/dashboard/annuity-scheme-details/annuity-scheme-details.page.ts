import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { NavController, PopoverController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';

@Component({
  selector: 'app-annuity-scheme-details',
  templateUrl: './annuity-scheme-details.page.html',
  styleUrls: ['./annuity-scheme-details.page.scss'],
})
export class AnnuitySchemeDetailsPage implements OnInit {
  param!: string;
  policyNumbers!: any;
  cidNo!: string;
  policyType!: string;

  deferredPolFlag = false;
  immediatePolFlag = false;
  emptyFlag = false;

  TEST:any
  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private popoverController: PopoverController,
    private router: Router
  ) { }

ngOnInit() {
  this.route.queryParams.subscribe(params => {
    this.param = params['param'];
    this.cidNo = params['cid'];
    this.policyType = params['type'];
  });

  if(this.param !== undefined){
    try {
      // First, try to parse as-is
      this.policyNumbers = JSON.parse(this.param);
    } catch (e) {
      try {
        // If that fails, try replacing single quotes with double quotes
        const fixedParam = this.param.replace(/'/g, '"');
        this.policyNumbers = JSON.parse(fixedParam);

        // Check if we got the invalid "[object Object]" string
        if (Array.isArray(this.policyNumbers) &&
            this.policyNumbers.length > 0 &&
            this.policyNumbers[0] === "[object Object]") {
          console.error('Received invalid object representation');
          this.policyNumbers = [];
          this.emptyFlag = true;
        }
      } catch (e2) {
        // If it's still not valid JSON, try other approaches
        console.error('Failed to parse param even after fixing quotes:', this.param);

        // Check if it's already an array-like string we can work with
        if (this.param.startsWith('[') && this.param.endsWith(']')) {
          // Extract content between brackets
          const content = this.param.slice(1, -1).trim();

          // If it's just "[object Object]", we can't recover the actual data
          if (content === "'[object Object]'" || content === '"[object Object]"' || content === '[object Object]') {
            console.error('Cannot recover original object data from "[object Object]"');
            this.policyNumbers = [];
            this.emptyFlag = true;
          } else {
            // Try to parse individual items if they're separated by commas
            try {
              const items = content.split(',').map(item => item.trim().replace(/^['"]|['"]$/g, ''));
              this.policyNumbers = items;
            } catch (e3) {
              this.policyNumbers = [];
              this.emptyFlag = true;
            }
          }
        } else {
          this.policyNumbers = [];
          this.emptyFlag = true;
        }
      }
    }
  }

  console.log('Parsed policyNumbers:', this.policyNumbers);
  console.log('cidNo:', this.cidNo);
  console.log('policyType:', this.policyType);

  if(this.policyNumbers && Array.isArray(this.policyNumbers) && this.policyNumbers.length > 0) {
    if(this.policyType == "defferedpolicyno"){
      this.deferredPolFlag = true;
    }
    if(this.policyType == "immediatepolicyno"){
      this.immediatePolFlag = true;
    }
  } else {
    this.emptyFlag = true;
  }
}

  //policyDetails Function
  policyDetails(policyNo:any, type:any){
    if(type === 'immediatedetails'){
      let navigationExtras: NavigationExtras = {
        queryParams: {
          param: policyNo,
          cidNo: this.cidNo,
          policyNumbers: this.policyNumbers
        }
      };
      this.router.navigate(['/dashboard/immediate-detail'], navigationExtras);
    } if(type === 'deferreddetails'){
      let navigationExtras: NavigationExtras = {
        queryParams: {
          param: policyNo,
          remitterCid: this.cidNo,
          policyNumbers: this.policyNumbers
        }
      };
      this.router.navigate(['/dashboard/deferred-detail'], navigationExtras);
    }
  }

  //back function
  back() {
    //this.navCtrl.navigateForward('/dashboard');
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: this.policyNumbers,
        cid: this.cidNo,
        type: 'defferedannuity'
      }
    };
    this.router.navigate(['/dashboard/common'], navigationExtras);
  }

  //open popover function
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


}
