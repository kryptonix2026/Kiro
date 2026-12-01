import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function RouteTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === '/404' || pathname !== '/') {
      document.title = '404 Crypt — Lost in the Haunted Lab | KIROWEEN';
    } else {
      document.title = 'KIROWEEN | 36-Hour Haunted Buildathon';
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <HashRouter>
      <RouteTitleManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
