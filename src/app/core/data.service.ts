import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_URL, LocalApiUrl } from '../app.constants';
import { Observable } from 'rxjs';

export class PaymentRequest {
  messagetype!: string;
  amount!: number;
  email!: string;
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  username: string = 'ugrodev';
  password: string = 'Pass@123';

  // Http Options
  httpOptions = {
    headers: new HttpHeaders({
      Authorization: 'Basic ' + btoa(`${this.username}:${this.password}`),
    }),
  };

  httpOptionsForXml = {
    headers: new HttpHeaders({
      'Content-Type': 'application/string',
      // Accept: 'application/json',
      // Authorization: `Bearer ` + this.token.jwt
    }),
  };

  paymentRequest: PaymentRequest;

  constructor(private http: HttpClient) {
    this.paymentRequest = new PaymentRequest();
  }
  //the below code is for sending the data from the
  //dashboard to the common page or any other page because we get the data in array
  private insuranceData: any[] = [];

  setData(data: any[]) {
    this.insuranceData = data;
  }

  getData() {
    return this.insuranceData;
  }
  // sending data to the other page ends

  getAppVersion() {
    return this.http.get(`${API_URL}/appversion`, this.httpOptions);
  }

  getAdvertisementImages() {
    return this.http.get(`${API_URL}/getAdvertisements`, this.httpOptions);
  }

  getLineOfBusinesses() {
    return this.http.get(`${API_URL}/lineofbusiness`, {});
  }

  getLineOfBusinessById(id: any) {
    return this.http.get(`${API_URL}/lineofbusinessdetails?id=${id}`, {});
  }

  postFeedBack(subject: any, message: any) {
    const url = `${API_URL}/sendmail?to=feedback@ricb.bt&from=ricbfeedback@gmail.com&subject=${subject}&message=${message}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, this.httpOptions);
  }

  sendMethodForOTP(method: string, userData: any) {
    return this.http.post(
      `${LocalApiUrl}/insurance/getOtp/${method}`,
      userData
    );
  }
  postUserRegistration(userData: any) {
    const url = `${LocalApiUrl}/insurance/addNewUser`;
    const requestUrl = encodeURI(url);
    return this.http.post(requestUrl, userData);
  }
  // postUserRegistration(userData: any) {
  //   const url = `${API_URL}/your-api-endpoint`;
  //   return this.http.post(url, userData);
  // }

  // forgotPassword(cidNo: any, otp: any){
  //   const url = `${API_URL}/forgotpasswordotp?cidNumber=${cidNo}&otp=${otp}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http.get(requestUrl, {}, {});
  // }

  verifyOTP(otp: any, cidNo: any) {
    const url = `${API_URL}/verifyotp?cid=${cidNo}&otp=${otp}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  // resetPassword(cidNo: any, mobileNo: any, password: any){
  //   const url = `${API_URL}/updatePassword?cidNo=${cidNo}&mobileNo=${mobileNo}&newPassword=${password}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  sendSMS(smsContent: any, mobileNo: any) {
    const url = `http://202.144.136.77/api/gateway.aspx?action=send&username=ricb&passphrase=12345678&message=${smsContent}&phone=${mobileNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  userProfile(cidNo: any): any {
    // const url = `${API_URL}/getUserprofile/${cidNo}`;
    const url = `${LocalApiUrl}/ricb/userprofile?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, this.httpOptions);
  }

  getCreditInvestment(cidNo) {
    console.log(cidNo);
    const url = `http://apps.ricb.bt/MyRICBapi/creditAccount.php?cid=${cidNo}`;
    //  const url = `https://apps.ricb.bt/mbob/credit.php?cid=${cidNo}`;

    // const url = `${API_URL}/credit/creditInvestment/${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getLifeInsurance(cidNo: any) {
    const url = `${API_URL}/generalinsurance?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl);
  }

  getLifeInsuranceDetails(policyNo: any) {
    const url = `${API_URL}/generalinsurancedetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getGeneralInsuranceReportDtls(policyNo, prodCode) {
    const url = `${API_URL}/getGeneralInsuranceReportDtls?policyNo=${policyNo}&prodCode=${prodCode}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  // //MTP & OTIP policy report details
  // getGeneralInsuranceDtls(policyNo: any){
  //   const url = `${API_URL}/getGeneralInsuranceDtls?policyNo=${policyNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getGeneralInsurance(cidNo: any) {
    const url = `${API_URL}/geninsurance?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getMotorTpPolicy(cidNo: any) {
    const url = `${API_URL}/motortppolicy?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getMotorCPPolicy(cidNo) {
    const url = `${API_URL}/motorcppolicy?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getFireSFPolicy(cidNo) {
    const url = `${API_URL}/firesfpolicy?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  // getMotorTpActivePolicy(cidNo: any){
  //   const url = `${API_URL}/motortpactivepolicy?cidNo=${cidNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  // getOTIPActivePolicy(cidNo: any){
  //   const url = `${API_URL}/otipactivepolicy?cidNo=${cidNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getGeneralActivePolicy(cidNo: any) {
    const url = `${API_URL}/generalactivepolicy?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getOtipCustomerDetail(cidNo: any) {
    const url = `${API_URL}/getOtipCustomer?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getCountry() {
    return this.http.get(`${API_URL}/getcountry`, {});
  }
  getTitle(){
    return this.http.get(`${API_URL}/gettitle`, {});
  }
  getMstatus(){
    return this.http.get(`${API_URL}/getMstatus`, {});
  }
  getContactType(){
    return this.http.get(`${API_URL}/getContactType`, {});
  }
  choosePlan(age: any, days: any, cidNo: any) {
    const url = `${API_URL}/getotipplan?age=${age}&days=${days}&cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  // choosePlanJp(age: any,days: any,cidNo: any){
  //   const url = `${API_URL}/getotipplanjp?age=${age}&days=${days}&cidNo=${cidNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }
  choosePlanAsian(age: any, days: any, cidNo: any) {
    const url = `${API_URL}/getotipplanasian?age=${age}&days=${days}&cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  choosePlanAll(age, days) {
    const url = `${API_URL}/getotipplanall?age=${age}&days=${days}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  // confirmOtipPlan(age: any,days: any,plan: any){
  //   const url = `${API_URL}/getotipplanfinal?age=${age}&days=${days}&plan=${plan}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getSeqId() {
    return this.http.get(`${API_URL}/getSeqId`, {});
  }

  // getRuralLife(cidNo: any){
  //   const url = `${API_URL}/getrurallife?cidNo=${cidNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getRuralMember(cidNo: any, uwYear: any) {
    const url = `${API_URL}/getruralmember?cidNo=${cidNo}&uwYear=${uwYear}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getRuralDtl(cidNo: any) {
    const url = `https://apps.ricb.bt/rliHouseholdDetails.php?cid=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

    getPaidStatus(householdNumber: any) {
    const url = `${API_URL}/getPaidStatus?householdNumber=${householdNumber}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

      getRLIPrem() {
    return this.http.get(`${API_URL}/getRLIprem`, {});
  }

  checkRuralLifePayment(serialNo: any) {
    const url = `${API_URL}/checkrlpayment?serialNo=${serialNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getGeneralclaims(cidNo: any) {
    const url = `${API_URL}/genclaimothers?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  trackGeneralclaims(cidNo: any) {
    const url = `${API_URL}/genTrackclaim?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, this.httpOptions);
  }
  getClaimStatusDetails(policyNo: any) {
    const url = `${API_URL}/genclaimStatus?accountNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getImmediateAnnuity(cidNo: any) {
    const url = `${API_URL}/immediateannuity?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getImmediateAnnuityDetails(policyNo: any) {
    const url = `${API_URL}/immediateannuitydetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getDeferredAnnuity(cidNo: any) {
    const url = `${API_URL}/deferredannuity?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  // getGeneralClaimOthersDetails(policyNo: any){
  //   const url = `${API_URL}/geninsurancedetails?policyNo=${policyNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getCreditInvestmentDetails(policyNo: any) {
    const url = `http://apps.ricb.bt/MyRICBapi/creditDetails.php?cid=${policyNo}`;
    // const url = `${API_URL}/creditinvestmentdetails?accountNo=${policyNo}`;

    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getGeneralInsuranceDetails(policyNo: any) {
    const url = `${API_URL}/geninsurancedetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  getMotorInsuranceDetails(policyNo: any) {
    const url = `${API_URL}/motorinsurancedetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }
  // getMotorDetails(policyNo: any){
  //   const url = `${API_URL}/motordetails?policyNo=${policyNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }
  // getMTPDetails(policyNo: any){
  //   const url = `${API_URL}/mtpdetails?policyNo=${policyNo}`;
  //   const requestUrl = encodeURI(url);
  //   return this.http
  //     .get(requestUrl, {}, {});
  // }

  getDeferredAnnuityDetails(policyNo: any) {
    const url = `${API_URL}/deferredannuitydetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getUserProfile(cidNo: any) {
    // previous code
    const url = `${API_URL}/userprofile?cidNo=${cidNo}`;
    // const url = `${API_URL}/getUserprofile?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  postPayment(
    cidNo: string,
    customerName: any,
    departmentCode: any,
    policyNo: any,
    amountToPay: any,
    orderNo: any,
    remitterCid: any
  ) {
    const url = `http://localhost:8080/insurance/insertLifePayment`;

    const requestBody = {
      cidNo: cidNo,
      custName: customerName,
      deptCode: departmentCode,
      policyNo: policyNo,
      amount: amountToPay,
      orderNo: orderNo,
      remitterCid: remitterCid,
    };

    console.log('URL:', url);
    console.log('Request Body:', requestBody);

    return this.http.post(url, requestBody);
  }

  insertIntoTransactionTable(payload: any) {
    const url = `http://localhost:8080/api/payments/transactions`;
    return this.http.post(url, payload, this.httpOptions);
  }

  insertRHI(payload) {
    const url = `http://localhost:8080/api/RHI/insert`;
    return this.http.post(url, payload, this.httpOptions);
  }
  // postPayment(cidNo: string, customerName: any, departmentCode: any, policyNo: any, amountToPay: any, orderNo: any, remitterCid: any) {
  //   const url = `${API_URL}/insertLifePaymentDetails`;
  //   const body = {
  //     cidNo: cidNo,
  //     customerName: customerName,
  //     departmentCode: departmentCode,
  //     policyNo: policyNo,
  //     amountToPay: amountToPay,
  //     orderNo: orderNo,
  //     remitterCid: remitterCid
  //   };
  //   console.log("URL:", url);
  //   return this.http.post(url, body);
  // }
  sendARRequest(amountToPay: any) {
    this.paymentRequest.messagetype = 'AR';
    this.paymentRequest.amount = 1;
    this.paymentRequest.email = 'feedback@ricb.bt';
    const request = JSON.stringify(this.paymentRequest);

    const url = `http://localhost:8080/paymentrequest?messagetype=AR&amount=${this.paymentRequest.amount}&email=feedback@ricb.bt`;
    const requestUrl = encodeURI(url);

    return (
      this.http
        //.post(`${API_URL}/paymentrequest`, {request}, {});
        .get(requestUrl, {})
    );
  }

  sendAERequest(transactionId: any, bankId: any, accountNo: any) {
    console.log(transactionId, bankId, accountNo);
    const url = `http://localhost:8080/accountenq?messagetype=AE&benf_TxnId=${transactionId}&bfs_remitterBankId=${bankId}&bfs_remitterAccNo=${accountNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  sendDRRequest(transactionId: any, otp: any) {
    const url = `http://localhost:8080/finalPaymentRequest?messagetype=DR&benf_TxnId=${transactionId}&bfs_remitterOtp=${otp}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getPPFMemo(cidNo: any) {
    const url = `http://localhost:8080/ricb/ppfmemo?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getGISReport(cidNo: any) {
    const url = `${API_URL}/gis?cidNo=${cidNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  updatePaymentDetails(
    transactionId: any,
    bankId: any,
    accountNo: any,
    debitAuthCode: any,
    orderNo: any
  ) {
    const url = `http://localhost:8080/insurance/updatePaymentFinal?txnId=${transactionId}&remitterBank==${bankId}&accNo=${accountNo}&authCode=${debitAuthCode}&orderNo=${orderNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getAllDzongkhag() {
    return this.http.get(
      `http://localhost:8080/ricb/getAllDzongkhags`,
      this.httpOptions
    );
  }
  getGewogById(id: any) {
    return this.http.get(
      `http://localhost:8080/ricb/getGewogsUnderDzongkhags?dzoCode=${id}`,
      this.httpOptions
    );
  }
  getRuralHousingDetails(cid: any) {
    return this.http.get(
      `http://localhost:8080/ricb/getHousingDetailsAgainstCID?cidNo=${cid}`,
      this.httpOptions
    );
  }
  getCustomerDetails(cid: any) {
    return this.http.get(
      `${API_URL}/ccdb/getcustomerdetails/${cid}`,
      this.httpOptions
    );
  }

  insertNyekorDtiPolicy(policyDetails: any) {
    this.http
      .post<any>(
        `${LocalApiUrl}/insertNyekorDtiPolicy`,
        policyDetails,
        this.httpOptions
      )
      .subscribe(
        (Response) => {
          console.log(Response);
        },
        (error) => {
          console.log(error);
        }
      );
  }

  getDtiNyekorDetails(cidNo: any) {
    return this.http.get(
      `${API_URL}/getPolciciesAgainstCid?cidNo=${cidNo}`,
      this.httpOptions
    );
  }

  getMCPPrevDetails(policyNo) {
    const url = `${API_URL}/mcpPrevdetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getFireSFPrevDetails(policyNo) {
    const url = `${API_URL}/fireSFPrevdetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getNyekorDetailsUsingTpnNo(cidNo: any) {
    return this.http.get(
      `http://localhost:8080/getUserDetailsAgainstTpn?cidNo=${cidNo}`
    );
  }

  sendEmail(
    to: string,
    subject: string,
    body: string,
    attachment: Blob
  ): Observable<any> {
    const formData = new FormData();
    formData.append('to', to);
    formData.append('subject', subject);
    formData.append('body', body);
    formData.append('attachment', attachment, 'report.pdf');

    return this.http.post(`http://localhost:8080/sendEmail`, formData);
  }

  updateBusinessProfileUpdate(formData: any) {
    return this.http.post(`${LocalApiUrl}/ccdb/createCCDBCustomer`, formData);
  }

  private apiUrl =
    'http://efimo.ricb.bt/eFIMO/RICB_LIVE_API/API/BG_Details/BG_status';
  BG_StatusValidation(bgLAN: any): Observable<any> {
    const payload = { BG_LAN: bgLAN };
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa('ugrodev:Pass@123'),
      'Content-Type': 'application/json',
    });

    return this.http.post(this.apiUrl, payload, { headers });
  }

  private CreditApiUrl = 'http://efimo.ricb.bt/eFIMO/RICB_LIVE_API/API/GET_SOA/SOA';
  LoanStatement(BS_LAN: any, fromDate: any, toDate: any): Observable<any> {
    const payload = {
      LAN: BS_LAN,
      FROM_DATE: fromDate,
      TO_DATE: toDate,
    };
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa('ugrodev:Pass@123'),
      'Content-Type': 'application/json',
    });
    console.log('hitting');
    return this.http.post(this.CreditApiUrl, payload, { headers });
  }

  getMotorMcpInsuranceDetails(policyNo) {
    const url = `${API_URL}/motormcpinsurancedetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  getFireSFDetails(policyNo) {
    const url = `${API_URL}/fireSFdetails?policyNo=${policyNo}`;
    const requestUrl = encodeURI(url);
    return this.http.get(requestUrl, {});
  }

  sendNyekorEmail(): void {
    const Data = {
      policyNo: '12345',
      originalPolicy: 'Nyekor',
      policyPeriodFrom: '2023-01-23',
      policyPeriodTo: '2023-01-23',
      insured: '42000',
      customerCode: 'asdfasd',
      address: 'asdfasdf',
      totalSumInsured: 'asdfsadf',
      totalPremium: 'asdfasdf',
      customer: 'asdf',
      operator: 'asdf',
      journeyPeriodFrom: '2023-01-23',
      journeyPeriodTo: '2023-01-23',
      noOfPassenger: '1',
      carrierType: 'asdf',
      journeyFrom: 'asdf',
      sumInsured: 'asdf',
      journeyTo: 'Phuentsholing',
      premium: '24000',
      customerName: 'Kezang Wangmo',
      citizenId: '11202005475',
      gender: 'male',
      phoneNo: 'phone',
      branchAddress: 'branch',
      emergencyContact: 'emergencyContact',
      Relation: 'Relation',
    };
    this.http
      .post(`http://localhost:8080/report/nyekorCertificate`, Data)
      .subscribe((Response) => {
        console.log(Response);
      });
  }

  sendDTIReport(): void {
    const Data = {
      policyNo: '12345',
      originalPolicy: 'Nyekor',
      policyPeriodFrom: '2023-01-23',
      policyPeriodTo: '2023-01-23',
      insured: '42000',
      customerCode: 'asdfasd',
      address: 'asdfasdf',
      totalSumInsured: 'asdfsadf',
      totalPremium: 'asdfasdf',
      customer: 'asdf',
      operator: 'asdf',
      journeyPeriodFrom: '2023-01-23',
      journeyPeriodTo: '2023-01-23',
      noOfPassenger: '1',
      carrierType: 'asdf',
      journeyFrom: 'asdf',
      sumInsured: 'asdf',
      journeyTo: 'Phuentsholing',
      premium: '24000',
      customerName: 'Kezang Wangmo',
      citizenId: '11202005475',
      gender: 'male',
      phoneNo: 'phone',
      branchAddress: 'branch',
      emergencyContact: 'emergencyContact',
      Relation: 'Relation',
    };
    this.http
      .post(`http://localhost:8080/report/dtiCertificate`, Data)
      .subscribe((Response) => {
        console.log(Response);
      });
  }



}
