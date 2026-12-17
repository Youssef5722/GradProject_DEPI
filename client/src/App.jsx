import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

import Layout from './layout/Layout.jsx';
import { ThemeProvider } from './lovable/lib/theme';
import { PortfolioProvider as DesignProvider } from './lovable/portfolio/store';
import { Route as Home } from './lovable/routes/index';
import { Route as Start } from './lovable/routes/start';
import { Route as Templates } from './lovable/routes/templates';
import BuilderPage from './pages/BuilderPage.jsx';
import CvReviewPage from './pages/CvReviewPage.jsx';
import CvUploadPage from './pages/CvUploadPage.jsx';
import PreviewPage from './pages/PreviewPage.jsx';

function Design() {
  return (
    <ThemeProvider>
      <DesignProvider>
        <Outlet />
      </DesignProvider>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Design />}>
        <Route path="/" element={<Home.component />} />
        <Route path="/start" element={<Start.component />} />
        <Route path="/templates" element={<Templates.component />} />
      </Route>
      <Route element={<Layout />}>
        <Route path="/upload-cv" element={<CvUploadPage />} />
        <Route path="/review-cv" element={<CvReviewPage />} />
        <Route path="/builder/:step" element={<BuilderPage />} />
        <Route path="/preview" element={<PreviewPage />} />
      </Route>
      <Route path="/builder" element={<Navigate to="/builder/basics" replace />} />
      <Route path="/cv/editor" element={<Navigate to="/upload-cv" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
