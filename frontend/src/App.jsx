import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ScorecardDetail from './pages/ScorecardDetail';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/scorecard/:runId" element={<ScorecardDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
