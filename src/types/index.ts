export type BatchStatus = 'draft' | 'bidding' | 'quoting' | 'sampling' | 'contracting' | 'fulfilling' | 'completed' | 'cancelled';

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export type QuotationStatus = 'draft' | 'submitted' | 'expired';

export type ContractStatus = 'pending' | 'signed' | 'executing' | 'completed';

export type FulfillmentStatus = 'pending' | 'shipped' | 'arrived' | 'inspected' | 'completed';

export interface ProcurementBatch {
  id: string;
  name: string;
  specification: string;
  grade: string;
  quantity: number;
  unit: string;
  arrivalDate: string;
  qualityStandard: string;
  status: BatchStatus;
  createdAt: string;
  budget?: number;
  remarks?: string;
  invitedSupplierIds: string[];
}

export interface Supplier {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  licenseNumber: string;
  foodLicenseNumber?: string;
  qualificationFiles: string[];
  overallScore: number;
  registeredAt: string;
  region: string;
  yearsInBusiness: number;
}

export interface BiddingRound {
  id: string;
  batchId: string;
  roundNumber: number;
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'active' | 'ended';
  minimumPrice?: number;
}

export interface SupplierRegistration {
  id: string;
  batchId: string;
  supplierId: string;
  status: RegistrationStatus;
  registeredAt: string;
  reviewNotes?: string;
}

export interface Quotation {
  id: string;
  registrationId: string;
  supplierId: string;
  roundId: string;
  batchId: string;
  unitPrice: number;
  taxRate: number;
  shippingFee: number;
  totalPrice: number;
  submittedAt: string;
  status: QuotationStatus;
  remarks?: string;
}

export interface Sample {
  id: string;
  batchId: string;
  supplierId: string;
  receivedAt: string;
  appearanceScore: number;
  fullnessScore: number;
  moistureScore: number;
  impurityScore: number;
  totalScore: number;
  inspector: string;
  inspectionReport?: string;
  notes?: string;
}

export interface Contract {
  id: string;
  batchId: string;
  supplierId: string;
  totalAmount: number;
  unitPrice: number;
  quantity: number;
  signDate: string;
  deliveryDate: string;
  status: ContractStatus;
  contractNumber: string;
  terms: string;
}

export interface Fulfillment {
  id: string;
  batchId: string;
  contractId: string;
  logisticsInfo: string;
  trackingNumber?: string;
  shippedAt?: string;
  arrivedAt?: string;
  shippedQuantity: number;
  qualifiedQuantity: number;
  returnedQuantity: number;
  deductedAmount: number;
  inspectionResult?: string;
  status: FulfillmentStatus;
  replenishmentNotes?: string;
}

export interface SettlementStats {
  totalProcurementAmount: number;
  totalSavedAmount: number;
  savingsRate: number;
  onTimeDeliveryRate: number;
  qualityPassRate: number;
  totalBatches: number;
  completedBatches: number;
  activeSuppliers: number;
}

export interface MonthlyTrend {
  month: string;
  procurementAmount: number;
  savedAmount: number;
}

export interface SupplierRanking {
  supplierId: string;
  companyName: string;
  priceCompetitiveness: number;
  qualityScore: number;
  onTimeRate: number;
  overallScore: number;
  totalOrders: number;
}
