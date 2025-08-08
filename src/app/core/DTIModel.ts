export interface PolicyReqDto {
  carrierNo: string;
  carrierType: string;
  destination: string;
  duration: string;
  endDate: string;
  originPlace: string;
  policyCustomers: PolicyCustomer[];
  // Add other properties as needed
}

interface PolicyCustomer {
  assuredName: string;
  cid: string;
  dob: string;
  gender: string;
  individualPremium: number;
  phoneNo: number;
  sumInsured: string;
  // Add other properties as needed
}

export interface NekorDetails {
  destination: string;
  originPlace: string;
  startDate: string;
  endDate: string;
  duration: number;
  carrierType: string;
}
