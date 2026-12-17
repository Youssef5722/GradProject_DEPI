
import { Route, Routes } from 'react-router-dom';

import Layout from './layout/Layout.jsx';
import BuilderPage from './pages/BuilderPage.jsx';
import CvReviewPage from './pages/CvReviewPage.jsx';
import CvUploadPage from './pages/CvUploadPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PreviewPage from './pages/PreviewPage.jsx';
import StartPage from './pages/StartPage.jsx';
import TemplatesPage from './pages/TemplatesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/start" element={<StartPage />} />
        <Route path="/upload-cv" element={<CvUploadPage />} />
        <Route path="/review-cv" element={<CvReviewPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/builder/:step" element={<BuilderPage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
