import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { PopoverController, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';

@Component({
  selector: 'app-new-third-party-motor-insurance',
  templateUrl: './new-third-party-motor-insurance.page.html',
  styleUrls: ['./new-third-party-motor-insurance.page.scss'],
})
export class NewThirdPartyMotorInsurancePage implements OnInit {
  registrationTypes: any[] = [];
  vehicleTypes: any[] = [];
  manufacturers: string[] = [];
  filteredModels: any[] = []; // models by selected manufacturer
  vehicleModels: any[] = []; // all models
  compareFn = (o1: any, o2: any) => o1 === o2;
  filteredManufacturers: string[] = [...this.manufacturers];
  isManufacturerModalOpen = false;
  manufacturerSearchTerm = '';

  // API Base URL
  private apiUrl = 'http://localhost:8080/api/mtp-policies';
  private apiUrlCustomer = 'http://ccdb.ricb.bt/api/getcustomerdetails';
  private bearerToken = 'ZJXS2TnhIosLeUeZI7rN2vcu3j3Tz2MMqlytKIwnxSaPkOnMf7PB0FwPhMG8ATgv';


  constructor(
    private popoverController: PopoverController,
    private http: HttpClient,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    this.fetchRegistrationTypes();
    this.fetchVehicleTypes();
    this.fetchManufacturers();
  }

  fetchRegistrationTypes() {
    this.http.get<any[]>('http://localhost:8080/registrationType').subscribe({
      next: (data) => {
        this.registrationTypes = data;
        console.log(this.registrationTypes)
      },
      error: (err) => {
        console.error('Failed to load registration types', err);
      }
    });
  }

  fetchVehicleTypes() {
    this.http.get<any[]>('http://localhost:8080/vehicleType').subscribe({
      next: (data) => this.vehicleTypes = data,
      error: (err) => console.error('Error loading vehicle types', err)
    });
  }

  fetchManufacturers() {
    this.http.get<any[]>('http://localhost:8080/vehicleModel').subscribe({
      next: (data) => {
        this.vehicleModels = data;
        // Get unique manufacturers
        const allMakers = data.map(item => item.cmName);
        this.manufacturers = [...new Set(allMakers)].sort();
      },
      error: (err) => console.error('Error loading manufacturers', err)
    });
  }

  customPopoverOptions = {
    header: 'Select Manufacturer',
    subHeader: 'Choose your vehicle manufacturer',
    message: 'Search and select from the list below',
    searchText: '',
    showSearchbar: true,
    searchPlaceholder: 'Search manufacturers...',
    onDidDismiss: () => {
      this.filteredManufacturers = [...this.manufacturers];
    }
  };

  // Add these new methods for modal functionality:
  openManufacturerModal() {
    this.isManufacturerModalOpen = true;
    this.filteredManufacturers = [...this.manufacturers];
    this.manufacturerSearchTerm = '';
  }

  closeManufacturerModal() {
    this.isManufacturerModalOpen = false;
    this.manufacturerSearchTerm = '';
    // Reset the filtered list when closing
    this.filteredManufacturers = [...this.manufacturers];
  }

  selectManufacturer(manufacturer: string) {
    this.vehicleData.manufacturer = manufacturer;
    this.onManufacturerChange(); // This calls your existing logic
    this.closeManufacturerModal();
  }

  onManufacturerSearch(event: any) {
    const searchTerm = event.target.value?.toLowerCase() || '';
    this.manufacturerSearchTerm = searchTerm;

    if (!searchTerm.trim()) {
      this.filteredManufacturers = [...this.manufacturers];
    } else {
      this.filteredManufacturers = this.manufacturers.filter(manufacturer =>
        manufacturer.toLowerCase().includes(searchTerm)
      );
    }
  }

  filterManufacturers(searchText: string) {
    if (!searchText || searchText.trim() === '') {
      this.filteredManufacturers = [...this.manufacturers];
    } else {
      this.filteredManufacturers = this.manufacturers.filter(manufacturer =>
        manufacturer.toLowerCase().includes(searchText.toLowerCase())
      );
    }
  }

  onManufacturerChange() {
    const selectedMaker = this.vehicleData.manufacturer;
    this.filteredModels = this.vehicleModels.filter(model => model.cmName === selectedMaker);

    // Automatically pick the first model and set vehicle data
    if (this.filteredModels.length > 0) {
      const model = this.filteredModels[0];
      this.vehicleData.model = model.modelName;
      this.vehicleData.cc = model.cc || 0;
      this.vehicleData.fuelType = model.fuel;
      this.vehicleData.passengerCapacity = model.passengerCapacity;
      this.vehicleData.weight = model.weight;
    } else {
      this.vehicleData.model = '';
      this.vehicleData.cc = '';
      this.vehicleData.fuelType = '';
      this.vehicleData.passengerCapacity = '';
      this.vehicleData.weight = '';
    }
  }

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

  policyType: 'new' | 'renewal' = 'new';

  // Customer search
  cidNumber: string = '';
  customerFound: boolean = false;
  customerData: any = null;

  // Vehicle data
  showProposalForm: boolean = false;
  currentDate: Date = new Date();
  endDate: Date = new Date(
  this.currentDate.getFullYear() + 1,
  this.currentDate.getMonth(),
  this.currentDate.getDate() - 1
);
  policyStartDate: string = new Date().toISOString();
  vehicleData: any = {
    registrationType: 'private',
    vehicleType: 'car',
    manufacturer: '',
    cc: '',
    model: '',
    variant: '',
    fuelType: '',
    passengerCapacity: '',
    registrationNo: '',
    yearOfManufacture: '',
    engineNo: '',
    chassisNo: '',
    registrationDate: new Date().toISOString(),
    weight: null
  };

  // Add-ons
  addOns: any = {
    paCover: true
  };

  // Premium calculation
  showPremium: boolean = false;
  premiumCalculated: boolean = false;
  premiumDetails: any = {
    base: 0,
    paCover: 0,
    total: 0
  };

  // Handle policy type change
  onPolicyTypeChange() {
    console.log('Policy type changed to:', this.policyType);
  }

  // Handle CID search
  onCIDSearch() {
    if (this.cidNumber.length >= 10) {
      this.getCustomerDetails();
    } else {
      // Clear results if CID is too short
      this.customerData = null;
      this.customerFound = false;
      this.showProposalForm = false;
    }
  }

  getCustomerDetails() {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.bearerToken}`,
      'Content-Type': 'application/json'
    });

    this.http.get(`${this.apiUrlCustomer}/${this.cidNumber}`, { headers }).subscribe({
      next: (response:any) => {
        this.customerData = response.response_data;
        this.customerFound = true;
        this.showProposalForm = true;
        console.log('Customer details:', response);
      },
      error: (error) => {
        this.customerFound = false;
        this.showProposalForm = false;
        console.error('Error fetching customer details:', error);
        this.customerData = null;
      }
    });
  }

  // Mock customer search function
  mockCustomerSearch() {
    if (this.cidNumber === '12345678901') {
      this.customerData = {
        cid: '12345678901',
        name: 'John Doe',
        gender: 'Male',
        dob: '1985-05-15',
        contact: '1712345678',
        address: '123 Main Street, Thimphu'
      };
      this.customerFound = true;
      this.showProposalForm = true;
    } else {
      this.customerFound = false;
      this.showProposalForm = false;
    }
  }

  // Calculate policy end date (start date + 1 year)
  calculateEndDate(): Date {
    if (!this.policyStartDate) return new Date();

    const startDate = new Date(this.policyStartDate);
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    return endDate;
  }

  getPaCoverPassengerCount(): number {
    if (!this.addOns.paCover) return 0;

    const passengerCapacity = parseInt(this.vehicleData.passengerCapacity) || 0;
    const vehicleType = this.vehicleData.vehicleType?.toLowerCase();

    if (vehicleType === 'bike' || vehicleType === 'motorcycle' || vehicleType === 'two-wheeler') {
      return 0;
    }

    return Math.max(0, passengerCapacity - 1);
  }

  getPaCoverPassengerRate(): number {
    const vehicleType = this.vehicleData.vehicleType?.toLowerCase();

    switch(vehicleType) {
      case 'taxi':
      case 'bus':
        return 210;
      case 'car':
      case 'private':
      case 'truck':
      case 'goods-carrier':
      default:
        return 150;
    }
  }

  validateVehicleData(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.vehicleData.vehicleType) {
      errors.push('Please select vehicle type');
    }

    // if (!this.vehicleData.cc || parseInt(this.vehicleData.cc) <= 0) {
    //   errors.push('Please enter valid engine CC');
    // }

    if (this.vehicleData.vehicleType === 'truck' && (!this.vehicleData.weight || parseInt(this.vehicleData.weight) <= 0)) {
      errors.push('Please enter valid vehicle weight for trucks');
    }

    if (!this.vehicleData.passengerCapacity || parseInt(this.vehicleData.passengerCapacity) <= 0) {
      errors.push('Please enter valid passenger capacity');
    }

    if (!this.vehicleData.registrationNo?.trim()) {
      errors.push('Please enter registration number');
    }

    if (!this.vehicleData.engineNo?.trim()) {
      errors.push('Please enter engine number');
    }

    if (!this.vehicleData.chassisNo?.trim()) {
      errors.push('Please enter chassis number');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  calculatePremium() {
    // Validate input data first
    const validation = this.validateVehicleData();
    if (!validation.isValid) {
      console.error('Validation errors:', validation.errors);
      this.presentToast('Please complete all required fields: ' + validation.errors.join(', '));
      return;
    }

    let basePremium = 0;
    let paCoverPremium = 0;

    // Get vehicle specifications
    const cc = parseInt(this.vehicleData.cc) || 0;
    const weight = parseInt(this.vehicleData.weight) || 0;
    const passengerCapacity = parseInt(this.vehicleData.passengerCapacity) || 0;
    const vehicleType = this.vehicleData.vehicleType?.toLowerCase();

    // Calculate base premium based on vehicle type and specifications
    switch(vehicleType) {
      case '1':
        // TWO-WHEELER rates based on CC
        if (cc <= 150) {
          basePremium = 75;
        } else if (cc > 150 && cc <= 250) {
          basePremium = 85;
        } else if (cc > 250) {
          basePremium = 95;
        }

        // PA Cover for two-wheelers (driver only)
        if (this.addOns.paCover) {
          paCoverPremium = 150 * 2;
        }
        break;

      case '4':
        // PRIVATE CARS rates based on CC
        if (cc <= 1500) {
          basePremium = 350;
        } else if (cc > 1500 && cc <= 2500) {
          basePremium = 450;
        } else if (cc > 2500) {
          basePremium = 550;
        }

        // PA Cover for private cars
        if (this.addOns.paCover) {
          const driverCover = 150;
          const passengerCount = Math.max(0, passengerCapacity);
          const passengerCover = passengerCount * 150;
          paCoverPremium = driverCover + passengerCover;
        }
        break;

      case '5':
        // TAXI rates based on CC
        if (cc <= 1500) {
          basePremium = 500;
        } else if (cc > 1500 && cc <= 2500) {
          basePremium = 550;
        } else if (cc > 2500) {
          basePremium = 600;
        }

        // PA Cover for taxis
        if (this.addOns.paCover) {
          const driverCover = 150;
          const passengerCount = Math.max(0, passengerCapacity - 1);
          const passengerCover = passengerCount * 210;
          paCoverPremium = driverCover + passengerCover;
        }
        break;

      case '2':
        // GOODS CARRIER rates based on weight
        if (weight <= 5000) {
          basePremium = 1800;
        } else if (weight > 5000 && weight <= 10000) {
          basePremium = 2100;
        } else if (weight > 10000) {
          basePremium = 2500;
        }

        // PA Cover for goods carrier
        if (this.addOns.paCover) {
          const driverCover = 150;
          const passengerCount = Math.max(0, passengerCapacity - 1);
          const passengerCover = passengerCount * 150;
          paCoverPremium = driverCover + passengerCover;
        }
        break;

      case '3':
        // BUS rates - same rate regardless of capacity
        basePremium = 1395;

        // PA Cover for buses
        if (this.addOns.paCover) {
          const driverCover = 150;
          const passengerCount = Math.max(0, passengerCapacity - 1);
          const passengerCover = passengerCount * 210;
          paCoverPremium = driverCover + passengerCover;
        }
        break;

      case '10':
      case '6':
      default:
        // OTHER MISC VEHICLES/EXCAVATORS
        basePremium = 500;

        // PA Cover for other vehicles
        if (this.addOns.paCover) {
          paCoverPremium = 150; // Driver only
        }
        break;
    }

    // Update premium details
    this.premiumDetails = {
      base: basePremium,
      paCover: paCoverPremium,
      total: basePremium + paCoverPremium
    };

    this.showPremium = true;
    this.premiumCalculated = true;

    console.log('Premium calculated:', {
      vehicleType: vehicleType,
      cc: cc,
      weight: weight,
      passengerCapacity: passengerCapacity,
      basePremium: basePremium,
      paCoverPremium: paCoverPremium,
      total: this.premiumDetails.total
    });
  }

  // NEW METHOD: Create policy data for API
  createPolicyData(): any {
    const currentYear = new Date().getFullYear();
    const policyStartDate = new Date();
    const policyEndDate = new Date();
    policyEndDate.setFullYear(policyEndDate.getFullYear() + 1);

    // Generate unique IDs (you might want to implement better ID generation)
    const transactionId = 'TXN' + Date.now();
    const requestId = 'REQ' + Date.now();

    return {
      // Required fields for the API
      id: `POL${Date.now()}`, // Generate unique policy ID
      requestId: requestId,
      transactionId: transactionId,
      transactionDate: new Date().toISOString(),
      remitterName: this.customerData.customer_name,
      remitterBank: 'CUSTOMER_BANK', // You might need to add this field to your form
      remitterMobileNo: this.customerData.contact,
      transactionStatus: 'SUCCESS',
      dataSource: 'MOBILE_APP',
      updatedDate: new Date().toISOString(),
      remarks: 'Policy created via mobile application',
      remmiterAccountNo: 'ACC' + Date.now(), // You might need to add this field

      // Policy specific fields
      underwritingYear: currentYear,
      productCode: 'MTP',
      customerCode: this.customerData.id,
      customerName: this.customerData.customer_name,
      customerCid: "11202005475",

      // Policy dates
      policyStartDate: policyStartDate.toISOString().split('T')[0], // Format: YYYY-MM-DD
      policyEndDate: policyEndDate.toISOString().split('T')[0],

      // Premium amounts
      basicTpCoverPremium: this.premiumDetails.base,
      premiumOwnerDriver: 150, // PA cover for driver
      premiumHelper: 50, // Set to 0 if no helper
      premiumPassenger: this.premiumDetails.paCover - 150, // PA cover for passengers only
      totalPremiumAmount: this.premiumDetails.total,

      // Policy details
      insuredType: 'I',
      ricbEmployee: 'N', // You might want to add this as a form field
      quotaHolderName: this.customerData.customer_name,
      tpLiability: 10000000, // 10 million default - you might want to make this configurable

      // Vehicle details
      imported: 'N', // You might want to add this as a form field
      model: this.vehicleData.model,
      monthYear: this.vehicleData.yearOfManufacture + '/01', // Format: YYYY/MM
      cubicCapacity: parseInt(this.vehicleData.cc),
      engineNo: this.vehicleData.engineNo,
      chassisNo: this.vehicleData.chassisNo,
      registrationNo: this.vehicleData.registrationNo,
      vehicleType: parseInt(this.vehicleData.vehicleType),
      fuelType: this.mapFuelType(this.vehicleData.fuelType),
      passengerCapacity: parseInt(this.vehicleData.passengerCapacity),
      weight: this.vehicleData.weight ? parseFloat(this.vehicleData.weight) : null,
      purchaseDate: new Date(this.vehicleData.registrationDate).toISOString().split('T')[0],
      registrationDate: new Date(this.vehicleData.registrationDate).toISOString().split('T')[0],
      vehicleCategory: this.mapVehicleCategory(this.vehicleData.vehicleType)
    };
  }

  // Helper method to map fuel type
  private mapFuelType(fuelType: string): string {
    switch(fuelType?.toLowerCase()) {
      case 'petrol': return 'P';
      case 'diesel': return 'D';
      case 'electric': return 'E';
      case 'cng': return 'C';
      default: return 'P';
    }
  }

  // Helper method to map vehicle category
  private mapVehicleCategory(vehicleType: string): number {
    // Map your vehicle types to categories (1-7)
    // This mapping depends on your business logic
    switch(vehicleType) {
      case '1': return 1; // Two Wheeler
      case '2': return 2; // Goods Carrier
      case '3': return 3; // Bus
      case '4': return 4; // Private Car
      case '5': return 5; // Taxi
      default: return 6; // Other
    }
  }

  // NEW METHOD: Save policy to backend
  async savePolicy() {
    const loading = await this.loadingController.create({
      message: 'Creating policy...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const policyData = this.createPolicyData();
      console.log('Sending policy data:', policyData);

      const response = await this.http.post<any>(this.apiUrl, policyData).toPromise();

      await loading.dismiss();

      if (response.success) {
        await this.presentSuccessAlert(response);
      } else {
        await this.presentErrorAlert(response.message || 'Failed to create policy');
      }

    } catch (error: any) {
      await loading.dismiss();
      console.error('Error saving policy:', error);

      let errorMessage = 'Failed to create policy. Please try again.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      await this.presentErrorAlert(errorMessage);
    }
  }

  // SUCCESS ALERT
  async presentSuccessAlert(response: any) {
    const alert = await this.alertController.create({
      header: 'Success!',
      message: `Policy created successfully!<br><br><strong>Policy Serial No:</strong> ${response.serialNo}<br><strong>Policy ID:</strong> ${response.data?.id || 'N/A'}`,
      buttons: [
        {
          text: 'OK',
          handler: () => {
            // Reset form or navigate to policy list
            this.resetForm();
          }
        }
      ]
    });
    await alert.present();
  }

  // ERROR ALERT
  async presentErrorAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // TOAST MESSAGE
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'warning'
    });
    await toast.present();
  }

  // RESET FORM
  resetForm() {
    this.showProposalForm = false;
    this.customerFound = false;
    this.showPremium = false;
    this.premiumCalculated = false;
    this.cidNumber = '';
    this.customerData = null;
    this.vehicleData = {
      registrationType: 'private',
      vehicleType: 'car',
      manufacturer: '',
      cc: '',
      model: '',
      variant: '',
      fuelType: '',
      passengerCapacity: '',
      registrationNo: '',
      yearOfManufacture: '',
      engineNo: '',
      chassisNo: '',
      registrationDate: new Date().toISOString(),
      weight: null
    };
    this.premiumDetails = {
      base: 0,
      paCover: 0,
      total: 0
    };
  }

  // UPDATED: Proceed to payment (now saves the policy)
  async proceedToPayment() {
    if (this.premiumCalculated) {
      // Validation before saving
      const validation = this.validateVehicleData();
      if (!validation.isValid) {
        await this.presentToast('Please complete all required fields: ' + validation.errors.join(', '));
        return;
      }

      // Show confirmation before saving
      const alert = await this.alertController.create({
        header: 'Confirm Policy Creation',
        message: `Are you sure you want to create this policy?<br><br><strong>Total Premium:</strong> BTN ${this.premiumDetails.total}<br><strong>Customer:</strong> ${this.customerData.name}`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Create Policy',
            handler: () => {
              this.savePolicy();
            }
          }
        ]
      });
      await alert.present();
    }
  }
}
