import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import GalleriesList from './pages/GalleriesList';
import GalleryDetail from './pages/GalleryDetail';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Works from './pages/admin/Works';
import Batches from './pages/admin/Batches';
import Authors from './pages/admin/Authors';
import Settings from './pages/admin/Settings';
import Galleries from './pages/admin/Galleries';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />
        <Route
          path="/galleries"
          element={
            <>
              <Navbar />
              <GalleriesList />
            </>
          }
        />
        <Route
          path="/gallery/:id"
          element={
            <>
              <Navbar />
              <GalleryDetail />
            </>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="works" element={<Works />} />
          <Route path="batches" element={<Batches />} />
          <Route path="authors" element={<Authors />} />
          <Route path="galleries" element={<Galleries />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
