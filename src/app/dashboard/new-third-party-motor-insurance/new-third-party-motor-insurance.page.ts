import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { PopoverController, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { PopoverPage } from 'src/app/component/popover/popover.page';
import { Router, NavigationExtras } from '@angular/router';
import { LocalApiUrl } from 'src/app/app.constants';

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
  customerCode='';
  // Fuel type options for the select
  fuelTypeOptions = [
    { value: 'P', label: 'Petrol' },
    { value: 'D', label: 'Diesel' },
    { value: 'E', label: 'Electric' },
    { value: 'C', label: 'CNG' }
  ];

  // API Base URL
  private apiUrl = `${LocalApiUrl}/api/mtp-policies`;
  private apiUrlCustomer = 'http://ccdb.ricb.bt/api/getcustomerdetails';
  private bearerToken = 'ZJXS2TnhIosLeUeZI7rN2vcu3j3Tz2MMqlytKIwnxSaPkOnMf7PB0FwPhMG8ATgv';
  private customerCodeSearch = `${LocalApiUrl}api/customer`


  constructor(
    private popoverController: PopoverController,
    private http: HttpClient,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private router: Router
  ) { }

  ngOnInit() {
    this.fetchRegistrationTypes();
    this.fetchVehicleTypes();
    this.fetchManufacturers();
    // Initialize registration prefix with default registration type
    this.updateRegistrationPrefix();

    // Check if returning from successful payment
    this.checkPaymentReturn();
  }

  fetchRegistrationTypes() {
    this.http.get<any[]>(`${LocalApiUrl}/registrationType`).subscribe({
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
    this.http.get<any[]>(`${LocalApiUrl}/vehicleType`).subscribe({
      next: (data) => this.vehicleTypes = data,
      error: (err) => console.error('Error loading vehicle types', err)
    });
  }

  fetchManufacturers() {
    this.http.get<any[]>(`${LocalApiUrl}/vehicleModel`).subscribe({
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
      this.vehicleData.modelCode = model.modelCode;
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

  // Handle registration type change and auto-populate prefix
  onRegistrationTypeChange() {
    this.updateRegistrationPrefix();
  }

  // Method to get registration prefix based on registration type
  getRegistrationPrefix(registrationType: string): string {
    switch(registrationType) {
      // case '1': return 'RBA-';
      // case '2': return 'BG-';
      // case '3': return 'RBP-';
      // case '4': return 'BP-';
      // case '5': return 'BT-';
      // case '6': return 'RBG-';
      // case '7': return '';
      default: return 'BP-';
    }
  }

  // Update registration number with prefix
  updateRegistrationPrefix() {
    const prefix = this.getRegistrationPrefix(this.vehicleData.registrationType);

    // If there's already a registration number, preserve the number part
    if (this.vehicleData.registrationNo) {
      // Remove any existing prefix
      let numberPart = this.vehicleData.registrationNo;
      const existingPrefixes = ['RBA-', 'BG-', 'RBP-', 'BP-', 'BT-', 'RBG-'];

      for (const existingPrefix of existingPrefixes) {
        if (numberPart.startsWith(existingPrefix)) {
          numberPart = numberPart.substring(existingPrefix.length);
          break;
        }
      }

      this.vehicleData.registrationNo = prefix + numberPart;
    } else {
      this.vehicleData.registrationNo = prefix;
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
    registrationType: '4', // Default to private vehicle (BP-)
    vehicleType: 'car',
    manufacturer: '',
    cc: '',
    model: '',
    modelCode: '',
    variant: '',
    fuelType: '',
    passengerCapacity: '',
    registrationNo: 'BP-', // Default prefix for private vehicles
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
    console.log('CID Search called, length:', this.cidNumber.length, 'CID:', this.cidNumber);
    if (this.cidNumber && this.cidNumber.length >= 11) {
      console.log('Calling getCustomerDetails...');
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
    next: (response: any) => {
      console.log('Customer details:', response);

      // Check if customer data is null
      if (!response.response_data || response.response_data === null) {
        this.customerFound = false;
        this.showProposalForm = false;
        this.customerData = null;
        this.showCustomerNotFoundAlert();
      } else {
        this.customerData = response.response_data;
        this.getCustomerCode(this.cidNumber);
        this.customerFound = true;
        this.showProposalForm = true;
      }
    },
    error: (error) => {
      this.customerFound = false;
      this.showProposalForm = false;
      console.error('Error fetching customer details:', error);
      this.customerData = null;
      this.showCustomerNotFoundAlert();
    }
  });
}

// Method to show alert when customer is not found
async showCustomerNotFoundAlert() {
  const alert = await this.alertController.create({
    header: 'Customer Not Found',
    message: 'RICB could not find customer data against your CID no. Please click OK to create new customer Profile with RICB',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
        handler: () => {
          console.log('User cancelled customer creation');
        }
      },
      {
        text: 'OK',
        role: 'confirm',
        handler: () => {
          this.redirectToCustomerRegistration();
        }
      }
    ]
  });

  await alert.present();
}

// Method to redirect to customer registration
redirectToCustomerRegistration() {
  // For Ionic app, you can use:
  window.open('https://my.ricb.bt/', '_system'); // Opens in system browser

  // Alternative for web app:
  // window.location.href = 'https://my.ricb.bt/';

  // Or if you want to open in new tab:
  // window.open('https://my.ricb.bt/', '_blank');
}

  getCustomerCode(cid:any){
    this.http.get(`${this.customerCodeSearch}/search?citizenId=${cid}`).subscribe((response:any)=>{
      console.log(response);
      this.customerCode = response.customerCode
    })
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
    console.log(vehicleType);
    switch(vehicleType) {
      case 'taxi':
        return 210;
      case '3':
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
        const driverCover = 150;
          const passengerCount = Math.max(0, passengerCapacity - 1);
        // PA Cover for other vehicles
        if (this.addOns.paCover) {
          const passengerCount = Math.max(0, passengerCapacity - 1);
          const passengerCover = passengerCount * 150;
          paCoverPremium = driverCover + passengerCover;; // Driver only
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
      transactionDate: this.formatToDDMMYYYY(new Date().toISOString()),
      remitterName: localStorage.getItem('name'),
      remitterBank: 'CUSTOMER_BANK', // You might need to add this field to your form
      remitterMobileNo: this.customerData.contact,
      transactionStatus: 'SUCCESS',
      dataSource: 'MyRICB',
      updatedDate: new Date().toISOString(),
      remarks: 'Policy created via mobile application',
      remmiterAccountNo: 'ACC' + Date.now(), // You might need to add this field

      // Policy specific fields
      underwritingYear: currentYear,
      productCode: 'MTP',
      customerCode: this.customerCode,
      customerName: this.customerData.customer_name,
      customerCid: "11202005475",

      // Policy dates (ISO format for LocalDateTime)
      policyStartDate: policyStartDate.toISOString(),
      policyEndDate: this.subtractOneDay(policyEndDate).toISOString(),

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
      tpLiability: this.vehicleData.vehicleType === '1' ? 200000 : 500000, // 10 million default - you might want to make this configurable

      // Vehicle details
      imported: 'N', // You might want to add this as a form field
      model: this.vehicleData.modelCode,
      monthYear: this.vehicleData.yearOfManufacture + '-01', // Format: YYYY-MM
      cubicCapacity: parseInt(this.vehicleData.cc),
      engineNo: this.vehicleData.engineNo,
      chassisNo: this.vehicleData.chassisNo,
      registrationNo: this.vehicleData.registrationNo,
      vehicleType: parseInt(this.vehicleData.vehicleType),
      fuelType: this.mapFuelType(this.vehicleData.fuelType),
      passengerCapacity: parseInt(this.vehicleData.passengerCapacity),
      weight: this.vehicleData.weight ? parseFloat(this.vehicleData.weight) : null,
      purchaseDate: new Date(this.vehicleData.registrationDate).toISOString(),
      registrationDate: new Date(this.vehicleData.registrationDate).toISOString(),
      vehicleCategory: this.mapVehicleCategory(this.vehicleData.vehicleType)
    };
  }

  // Function to format date to DD-MM-YYYY
 formatDateToDDMMYYYY(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

// Function to subtract one day from date
 subtractOneDay(date) {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() - 1);
    return newDate;
}

// Function to format date string to proper ISO DateTime format
formatToDDMMYYYY(dateString: string): string {
  console.log('formatToDDMMYYYY input:', dateString);

  let date: Date;

  // If it's already in dd/MM/yyyy format, return as is
  if (dateString && dateString.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
    console.log('Already in dd/MM/yyyy format, returning:', dateString);
    return dateString;
  }

  // If it's in ISO format (contains T), parse it
  if (dateString && dateString.includes('T')) {
    date = new Date(dateString);
    console.log('Parsed ISO format');
  }
  // If it's in YYYY/MM/DD format, convert
  else if (dateString && dateString.includes('/')) {
    const parts = dateString.split('/');
    if (parts.length === 3) {
      // Create date from YYYY/MM/DD format
      date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      console.log('Parsed YYYY/MM/DD format');
    } else {
      date = new Date();
    }
  }
  // If it's in YYYY-MM-DD format, convert
  else if (dateString && dateString.includes('-') && dateString.length === 10) {
    date = new Date(dateString);
    console.log('Parsed YYYY-MM-DD format');
  }
  // Fallback to current date
  else {
    date = new Date();
    console.log('Unrecognized format, using current date');
  }

  // Format to dd/MM/yyyy
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // +1 because months are 0-indexed
  const year = date.getFullYear().toString();

  const formattedDate = `${day}/${month}/${year}`;
  console.log('Final formatted date:', formattedDate);
  return formattedDate;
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

  // Method called when fuel type is manually changed
  onFuelTypeChange(event: any) {
    this.vehicleData.fuelType = event.detail.value;
    console.log('Fuel type changed to:', this.getFuelTypeDisplay(this.vehicleData.fuelType));
  }

  // Method to get display name for fuel type
  getFuelTypeDisplay(fuelTypeCode: string): string {
    const fuelType = this.fuelTypeOptions.find(option => option.value === fuelTypeCode);
    return fuelType ? fuelType.label : 'Petrol';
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

  // NEW METHOD: Save policy to backend with payment data
  async savePolicy(paymentData?: any) {
    const loading = await this.loadingController.create({
      message: 'Creating policy...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      let policyData;

      if (paymentData) {
        // Use payment data if provided (from successful payment)
        policyData = this.createPolicyDataWithPayment(paymentData);
      } else {
        // Fallback to old method (for backward compatibility)
        policyData = this.createPolicyData();
      }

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

  // NEW METHOD: Create policy data with actual payment information
  createPolicyDataWithPayment(paymentData: any): any {
    const currentYear = new Date().getFullYear();
    const policyStartDate = new Date();
    const policyEndDate = new Date();
    policyEndDate.setFullYear(policyEndDate.getFullYear() + 1);

    return {
      // Required fields for the API with actual payment data
      id: this.pendingPolicyData?.id || `POL${Date.now()}`,
      requestId: paymentData.requestId || `REQ${Date.now()}`,
      transactionId: paymentData.transactionId,
      transactionDate: this.formatToDDMMYYYY(paymentData.transactionDate),
      remitterName: localStorage.getItem('name'),
      remitterBank: paymentData.remitterBank,
      remitterMobileNo: localStorage.getItem('mobile'),
      transactionStatus: paymentData.transactionStatus,
      dataSource: paymentData.dataSource || 'MyRICB',
      updatedDate: new Date().toISOString(),
      remarks: 'Policy created via mobile application after successful payment',
      remmiterAccountNo: paymentData.remitterAccountNo,

      // Policy specific fields
      underwritingYear: currentYear,
      productCode: 'MTP',
      customerCode: this.customerCode,
      customerName:localStorage.getItem('name'),
      customerCid: localStorage.getItem('cid'),

      // Policy dates (ISO format for LocalDateTime)
      policyStartDate: policyStartDate.toISOString(),
      policyEndDate: this.subtractOneDay(policyEndDate).toISOString(),

      // Premium amounts
      basicTpCoverPremium: this.premiumDetails.base,
      premiumOwnerDriver: 150, // PA cover for driver
      premiumHelper: 50, // Set to 0 if no helper
      premiumPassenger: this.premiumDetails.paCover - 150, // PA cover for passengers only
      totalPremiumAmount: this.premiumDetails.total,

      // Policy details
      insuredType: 'I',
      ricbEmployee: 'N',
      quotaHolderName: this.customerData.customer_name,
      tpLiability: this.vehicleData.vehicleType === '1' ? 200000 : 500000,

      // Vehicle details
      imported: 'N',
      model: this.vehicleData.modelCode,
      monthYear: this.vehicleData.yearOfManufacture + '-01', // Format: YYYY-MM
      cubicCapacity: parseInt(this.vehicleData.cc),
      engineNo: this.vehicleData.engineNo,
      chassisNo: this.vehicleData.chassisNo,
      registrationNo: this.vehicleData.registrationNo,
      vehicleType: parseInt(this.vehicleData.vehicleType),
      fuelType: this.mapFuelType(this.vehicleData.fuelType),
      passengerCapacity: parseInt(this.vehicleData.passengerCapacity),
      weight: this.vehicleData.weight ? parseFloat(this.vehicleData.weight) : null,
      purchaseDate: new Date(this.vehicleData.registrationDate).toISOString(),
      registrationDate: new Date(this.vehicleData.registrationDate).toISOString(),
      vehicleCategory: this.mapVehicleCategory(this.vehicleData.vehicleType)
    };
  }

  // SUCCESS ALERT
  async presentSuccessAlert(response: any) {
    const alert = await this.alertController.create({
      header: 'Success!',
      message: `Policy created successfully!<br><br><strong>Policy Serial No:</strong> ${response.serialNo}<br><strong>Policy ID:</strong> ${response.data?.id || 'N/A'}`,
      buttons: [
        {
          text: 'View & Download Report',
          handler: () => {
            this.viewAndDownloadReport(response.serialNo);
          }
        },
        {
          text: 'Close',
          handler: () => {
            this.resetForm();
          }
        }
      ]
    });
    await alert.present();
  }

  // VIEW AND DOWNLOAD REPORT
  async viewAndDownloadReport(serialNo: number) {
    const loading = await this.loadingController.create({
      message: 'Loading report...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const reportUrl = `https://apps.ricb.bt/san/report/mtp_cert_online.php?polNo=${serialNo}`;

      await loading.dismiss();

      // Display the report in a modal with iframe
      await this.displayReportModal(reportUrl, serialNo);

    } catch (error) {
      await loading.dismiss();
      console.error('Error loading report:', error);
      await this.presentErrorAlert('Failed to load report. Please try again later.');
    }
  }

  // DISPLAY REPORT MODAL
  async displayReportModal(reportUrl: string, serialNo: number) {
    const alert = await this.alertController.create({
      header: 'Policy Report',
      message: `
        <div style="height: 400px; overflow-y: auto;">
          <iframe src="${reportUrl}" style="width: 100%; height: 100%; border: none;"
                  onload="this.style.opacity='1';"
                  onerror="this.innerHTML='<p style=\\"text-align: center; padding: 20px;\\">Unable to load report. Please try downloading instead.</p>'"></iframe>
        </div>
      `,
      buttons: [
        {
          text: 'Download PDF',
          handler: () => {
            this.downloadReport(reportUrl, serialNo);
          }
        },
        {
          text: 'Open in Browser',
          handler: () => {
            this.openInBrowser(reportUrl);
          }
        },
        {
          text: 'Close',
          handler: () => {
            this.resetForm();
          }
        }
      ],
      cssClass: 'report-modal'
    });
    await alert.present();

    // Auto-download after a short delay to allow user to see the report first
    setTimeout(() => {
      this.downloadReport(reportUrl, serialNo);
    }, 3000);
  }

  // DOWNLOAD REPORT
  async downloadReport(reportUrl: string, serialNo: number) {
    try {
      // Check if we're in a Cordova/mobile environment
      if ((window as any).cordova) {
        // Use InAppBrowser for mobile
        const browser = (window as any).cordova.InAppBrowser.open(
          reportUrl,
          '_system',
          'location=yes,clearcache=yes,clearsessioncache=yes'
        );
      } else {
        // For web, create a download link
        const link = document.createElement('a');
        link.href = reportUrl;
        link.download = `policy_report_${serialNo}.pdf`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      // Show success message
      const toast = await this.toastController.create({
        message: 'Report download initiated',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

    } catch (error) {
      console.error('Error downloading report:', error);
      await this.presentToast('Failed to download report. Opening in browser instead.');
      // Fallback: open in browser
      this.openInBrowser(reportUrl);
    }
  }

  // OPEN IN BROWSER
  async openInBrowser(reportUrl: string) {
    try {
      // Check if we're in a Cordova/mobile environment
      if ((window as any).cordova) {
        // Use InAppBrowser for mobile
        const browser = (window as any).cordova.InAppBrowser.open(
          reportUrl,
          '_system',
          'location=yes,clearcache=yes,clearsessioncache=yes'
        );
      } else {
        // For web, open in new tab
        window.open(reportUrl, '_blank', 'noopener,noreferrer');
      }

      const toast = await this.toastController.create({
        message: 'Report opened in browser',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

    } catch (error) {
      console.error('Error opening report in browser:', error);
      await this.presentToast('Failed to open report. Please copy the URL manually.');
    }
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

  // Store policy data for after payment
  private pendingPolicyData: any = null;

  // UPDATED: Proceed to payment (initiates payment flow)
  async proceedToPayment() {
    if (this.premiumCalculated) {
      // Validation before payment
      const validation = this.validateVehicleData();
      if (!validation.isValid) {
        await this.presentToast('Please complete all required fields: ' + validation.errors.join(', '));
        return;
      }

      // Store policy data for after successful payment
      this.pendingPolicyData = this.createPolicyData();

      // Show payment confirmation
      const alert = await this.alertController.create({
        header: 'Confirm Payment',
        message: `Are you sure you want to proceed with payment?<br><br><strong>Total Premium:</strong> BTN ${this.premiumDetails.total}<br><strong>Customer:</strong> ${this.customerData.customer_name}`,
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Proceed to Payment',
            handler: () => {
              this.initiatePayment();
            }
          }
        ]
      });
      await alert.present();
    }
  }

  // NEW: Initiate payment process
  async initiatePayment() {
    const loading = await this.loadingController.create({
      message: 'Initiating payment...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const orderNo = Math.floor(1000000000 + Math.random() * 9000000000);

      // Call sendARRequest to get bank list (no need to register payment yet)
      const arResponse = await this.http.get<any>(
        `${LocalApiUrl}/paymentrequest?messagetype=AR&amount=1&email=feedback@ricb.bt`
      ).toPromise();

      await loading.dismiss();

      const finalCheckSum = arResponse[0].arresponse.toString();
      const checkSumString = finalCheckSum.split('&');
      const txnId = checkSumString[0].split('=');
      const status = checkSumString[1].split('=');

      if (status[1] === 'Success') {
        const bankListString: string[] = checkSumString[2].split('=');
        const bankList: string[] = bankListString[1].split('#');

        // Navigate to payment page with parameters
        this.navigateToPaymentPage(bankList, txnId[1], orderNo);
      } else {
        throw new Error('AR Request failed');
      }

    } catch (error: any) {
      await loading.dismiss();
      console.error('Error initiating payment:', error);

      let errorMessage = 'Failed to initiate payment. Please try again.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      await this.presentErrorAlert(errorMessage);
    }
  }

  // NEW: Navigate to payment page
  private navigateToPaymentPage(bankList: string[], transactionId: string, orderNo: number) {
    // Store policy data in session storage for retrieval after payment
    sessionStorage.setItem('pendingMTPPolicy', JSON.stringify(this.pendingPolicyData));

    // Use Angular Router with NavigationExtras (same as life insurance)
    let navigationExtras: NavigationExtras = {
      queryParams: {
        param: bankList,
        txnId: transactionId,
        orderNo: orderNo,
        cidNo: this.cidNumber,
        policyNo: this.pendingPolicyData.id,
        // amount: this.premiumDetails.total,
        amount: 1,
        type: 'mtp'
      }
    };

    this.router.navigate(['/dashboard/payment'], navigationExtras);
  }

  // NEW: Check if returning from successful payment
  private checkPaymentReturn() {
    // Check URL parameters for payment success
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const serialNo = urlParams.get('serialNo');
    const transactionId = urlParams.get('transactionId');

    if (success === 'true' && serialNo && transactionId) {
      // Show success message and trigger report display
      setTimeout(() => {
        this.presentSuccessAlert({
          success: true,
          message: 'Policy created successfully after payment',
          serialNo: parseInt(serialNo),
          transactionId: transactionId
        });
      }, 1000);

      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  async onEngineNoChange() {
    if (this.vehicleData.engineNo && this.vehicleData.engineNo.length > 0) {
      await this.checkEnginePolicy(this.vehicleData.engineNo);
    }
  }

  // Method to check if engine number has active policy
  async checkEnginePolicy(engineNo: string) {
    try {
      const response: any = await this.http.get(
      `${LocalApiUrl}/checkEnginePolicy/${engineNo}`
      ).toPromise();

      console.log('Policy check response:', response);

      // If policy exists, show alert
      if (response && response.length > 0) {
        const policyNumbers = response.map((policy: any) => policy.policyNo).join(', ');
        await this.showPolicyExistsAlert(policyNumbers);

        // Optional: Clear the engine number or prevent form submission
        this.vehicleData.engineNo = '';
      }
    } catch (error) {
      console.error('Error checking engine policy:', error);
    }
  }

  // Method to show alert when policy exists
  async showPolicyExistsAlert(policyNumbers: string) {
    const alert = await this.alertController.create({
      header: 'Policy Already Active',
      message: `The vehicle with this engine number is already insured against policy no. : ${policyNumbers}`,
      buttons: [
        {
          text: 'OK',
          role: 'confirm',
          handler: () => {
            console.log('User acknowledged existing policy');
          }
        }
      ]
    });

    await alert.present();
  }

  // Optional: Method to validate on blur (when user leaves the field)
  async validateEngineNumber() {
    if (this.vehicleData.engineNo && this.vehicleData.engineNo.trim() !== '') {
      await this.checkEnginePolicy(this.vehicleData.engineNo.trim());
    }
  }
}
