import { Navigate, Route, Routes } from 'react-router-dom';
import BuilderPage from './pages/BuilderPage.jsx';
import HomePage from './pages/HomePage.jsx';
import PreviewPage from './pages/PreviewPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/builder/:step" element={<BuilderPage />} />
      <Route path="/preview" element={<PreviewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
