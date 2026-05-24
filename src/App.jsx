import { useState } from 'react';
import Sidebar from './components/Sidebar';
import KpiCards from './components/KpiCards';
import ProfitTable from './components/ProfitTable';
import TrafficPanel from './components/TrafficPanel';
import { useReverseCalc, useForecastCalc } from './hooks/useFinancialCalc';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('reverse');
  const reverse = useReverseCalc();
  const forecast = useForecastCalc();

  const current = activeTab === 'forecast' ? forecast : reverse;

  return (
    <div className="app">
      <Sidebar mode={activeTab} params={current.params} updateParam={current.updateParam} />
      <main className="main-content">
        <header className="top-bar">
          <div className="top-bar-left">
            <h1 className="app-title">店铺运营财务模型 <span className="version">V1.0</span></h1>
          </div>
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'reverse' ? 'active' : ''}`}
              onClick={() => setActiveTab('reverse')}
            >
              利润倒推
            </button>
            <button
              className={`tab ${activeTab === 'forecast' ? 'active' : ''}`}
              onClick={() => setActiveTab('forecast')}
            >
              运营预测
            </button>
          </div>
        </header>

        <div className="content-area">
          <KpiCards result={current.result} mode={activeTab} />
          <ProfitTable result={current.result} mode={activeTab} />
          <TrafficPanel result={current.result} />
        </div>
      </main>
    </div>
  );
}

export default App;
