import { create } from 'zustand';
import type {
  ProcurementBatch,
  Supplier,
  BiddingRound,
  SupplierRegistration,
  Quotation,
  Sample,
  Contract,
  Fulfillment,
  SettlementStats,
  MonthlyTrend,
  SupplierRanking,
} from '@/types';
import {
  mockBatches,
  mockSuppliers,
  mockBiddingRounds,
  mockRegistrations,
  mockQuotations,
  mockSamples,
  mockContracts,
  mockFulfillments,
  mockSettlementStats,
  mockMonthlyTrends,
  mockSupplierRankings,
} from '@/data/mockData';

interface AppState {
  batches: ProcurementBatch[];
  suppliers: Supplier[];
  biddingRounds: BiddingRound[];
  registrations: SupplierRegistration[];
  quotations: Quotation[];
  samples: Sample[];
  contracts: Contract[];
  fulfillments: Fulfillment[];
  settlementStats: SettlementStats;
  monthlyTrends: MonthlyTrend[];
  supplierRankings: SupplierRanking[];
  selectedBatchId: string | null;
  setSelectedBatchId: (id: string | null) => void;
  addBatch: (batch: ProcurementBatch) => void;
  updateBatch: (id: string, updates: Partial<ProcurementBatch>) => void;
  updateRegistration: (id: string, updates: Partial<SupplierRegistration>) => void;
  addQuotation: (quotation: Quotation) => void;
  addSample: (sample: Sample) => void;
  updateSample: (id: string, updates: Partial<Sample>) => void;
  addContract: (contract: Contract) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  updateFulfillment: (id: string, updates: Partial<Fulfillment>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  batches: mockBatches,
  suppliers: mockSuppliers,
  biddingRounds: mockBiddingRounds,
  registrations: mockRegistrations,
  quotations: mockQuotations,
  samples: mockSamples,
  contracts: mockContracts,
  fulfillments: mockFulfillments,
  settlementStats: mockSettlementStats,
  monthlyTrends: mockMonthlyTrends,
  supplierRankings: mockSupplierRankings,
  selectedBatchId: null,
  setSelectedBatchId: (id) => set({ selectedBatchId: id }),
  addBatch: (batch) => set((state) => ({ batches: [...state.batches, batch] })),
  updateBatch: (id, updates) =>
    set((state) => ({
      batches: state.batches.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    })),
  updateRegistration: (id, updates) =>
    set((state) => ({
      registrations: state.registrations.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    })),
  addQuotation: (quotation) =>
    set((state) => ({ quotations: [...state.quotations, quotation] })),
  addSample: (sample) => set((state) => ({ samples: [...state.samples, sample] })),
  updateSample: (id, updates) =>
    set((state) => ({
      samples: state.samples.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),
  addContract: (contract) => set((state) => ({ contracts: [...state.contracts, contract] })),
  updateContract: (id, updates) =>
    set((state) => ({
      contracts: state.contracts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  updateFulfillment: (id, updates) =>
    set((state) => ({
      fulfillments: state.fulfillments.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),
}));
