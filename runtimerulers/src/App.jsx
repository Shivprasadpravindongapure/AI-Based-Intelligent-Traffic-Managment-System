import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import TrafficSimulation from './pages/TrafficSimulation';
import AdminDashboard from './pages/AdminDashboard';
import PollutionControl from './pages/PollutionControl';
import ComparisonPage from './pages/ComparisonPage';
import './index.css';
import './App.css'; // Optional specific App styles

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<TrafficSimulation />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/pollution" element={<PollutionControl />} />
            <Route path="/comparison" element={<ComparisonPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
