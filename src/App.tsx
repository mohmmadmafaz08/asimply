import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import {
  AiAutopilot,
  AiVisibility,
  AnswerEngineOptimization,
  Product,
  SeoAudit,
} from './pages/ProductPages';
import {
  Integrations,
  Methodology,
  PricingPage,
  Security,
} from './pages/CompanyPages';
import { DesignSystem } from './pages/DesignSystem';
import { LeadsPage } from './pages/LeadsPage';
import { ASIMPLY_EASE } from './lib/motion';

function AnimatedRoutes() {
  const location = useLocation();
  const reduce = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.35, ease: ASIMPLY_EASE }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/product" element={<Product />} />
          <Route path="/product/seo-audit" element={<SeoAudit />} />
          <Route
            path="/product/answer-engine-optimization"
            element={<AnswerEngineOptimization />}
          />
          <Route path="/product/ai-visibility" element={<AiVisibility />} />
          <Route path="/product/ai-autopilot" element={<AiAutopilot />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/security" element={<Security />} />
          <Route path="/admin/leads" element={<LeadsPage />} />
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </BrowserRouter>
  );
}
