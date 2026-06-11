import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProcurementPlan from '@/pages/ProcurementPlan';
import BiddingHall from '@/pages/BiddingHall';
import SupplierRegistration from '@/pages/SupplierRegistration';
import QuotationComparison from '@/pages/QuotationComparison';
import SampleAcceptance from '@/pages/SampleAcceptance';
import ContractConfirmation from '@/pages/ContractConfirmation';
import FulfillmentTracking from '@/pages/FulfillmentTracking';
import SettlementReview from '@/pages/SettlementReview';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/procurement-plan" replace />} />
          <Route path="/procurement-plan" element={<ProcurementPlan />} />
          <Route path="/bidding-hall" element={<BiddingHall />} />
          <Route path="/supplier-registration" element={<SupplierRegistration />} />
          <Route path="/quotation-comparison" element={<QuotationComparison />} />
          <Route path="/sample-acceptance" element={<SampleAcceptance />} />
          <Route path="/contract-confirmation" element={<ContractConfirmation />} />
          <Route path="/fulfillment-tracking" element={<FulfillmentTracking />} />
          <Route path="/settlement-review" element={<SettlementReview />} />
        </Routes>
      </Layout>
    </Router>
  );
}
