import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Weather from './pages/Weather';
import Crops from './pages/Crops';
import Prices from './pages/Prices';
import Order from './pages/Order';
import MyOrders from './pages/MyOrders';
import AdminDashboard from './pages/AdminDashboard';
import DiseaseDetection from './pages/DiseaseDetection';
import VoiceAssistant from './components/VoiceAssistant';
import { LanguageProvider } from './context/LanguageContext';
import './styles/App.css';

const PrivateRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <LanguageProvider>
      <Router>
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <>
              <Navbar />
              <Dashboard />
            </>
          </PrivateRoute>
        } />
        <Route path="/weather" element={
          <PrivateRoute>
            <>
              <Navbar />
              <Weather />
            </>
          </PrivateRoute>
        } />
        <Route path="/crops" element={
          <PrivateRoute>
            <>
              <Navbar />
              <Crops />
            </>
          </PrivateRoute>
        } />
        <Route path="/prices" element={
          <PrivateRoute>
            <>
              <Navbar />
              <Prices />
            </>
          </PrivateRoute>
        } />
        <Route path="/order" element={
          <PrivateRoute>
            <>
              <Navbar />
              <Order />
            </>
          </PrivateRoute>
        } />
        <Route path="/my-orders" element={
          <PrivateRoute>
            <>
              <Navbar />
              <MyOrders />
            </>
          </PrivateRoute>
        } />
        <Route path="/disease" element={
          <PrivateRoute>
            <>
              <Navbar />
              <DiseaseDetection />
            </>
          </PrivateRoute>
        } />
        <Route path="/voice" element={
          <PrivateRoute>
            <>
              <Navbar />
              <VoiceAssistant />
            </>
          </PrivateRoute>
        } />
        <Route path="/admin" element={
          <PrivateRoute>
            <>
              <Navbar />
              <AdminDashboard />
            </>
          </PrivateRoute>
        } />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
   </LanguageProvider>
  );
}

export default App;
