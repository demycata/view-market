import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Bitcoin, RefreshCw, Moon, Sun, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

// Configuración de la API del backend
const API_BASE_URL = 'http://localhost:3001/api';

const FinancialDashboard = () => {
  // Estados principales
  const [bonds, setBonds] = useState([]);
  const [dollarRates, setDollarRates] = useState([]);
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [darkMode, setDarkMode] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  // Fetch de datos
  const fetchData = async () => {
    try {
      setError(null);
      const [bondsRes, dollarRes, cryptoRes] = await Promise.all([
        fetch(`${API_BASE_URL}/bonds`),
        fetch(`${API_BASE_URL}/dollar`),
        fetch(`${API_BASE_URL}/crypto`)
      ]);

      if (!bondsRes.ok || !dollarRes.ok || !cryptoRes.ok) {
        throw new Error('Error al obtener datos');
      }

      const [bondsData, dollarData, cryptoData] = await Promise.all([
        bondsRes.json(),
        dollarRes.json(),
        cryptoRes.json()
      ]);

      setBonds(bondsData);
      setDollarRates(dollarData);
      setCryptos(cryptoData);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto-refresh cada 30 segundos
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Componente de tarjeta de bono
  const BondCard = ({ bond }) => {
    const isPositive = bond.variation >= 0;
    
    return (
      <div className={`bond-card ${darkMode ? 'dark' : 'light'}`}>
        <div className="bond-header">
          <div>
            <h3 className="bond-ticker">{bond.ticker}</h3>
            <p className="bond-name">{bond.name}</p>
          </div>
          <div className={`variation-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(bond.variation).toFixed(2)}%
          </div>
        </div>
        
        <div className="bond-metrics">
          <div className="metric">
            <span className="metric-label">Precio</span>
            <span className="metric-value">${bond.price.toFixed(2)}</span>
          </div>
          <div className="metric">
            <span className="metric-label">Volumen</span>
            <span className="metric-value">${(bond.volume / 1000000).toFixed(1)}M</span>
          </div>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={bond.chartData}>
              <defs>
                <linearGradient id={`gradient-${bond.ticker}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke={isPositive ? '#10b981' : '#ef4444'} 
                fill={`url(#gradient-${bond.ticker})`}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // Componente de tarjeta de dólar
  const DollarCard = ({ rate }) => {
    return (
      <div className={`dollar-card ${darkMode ? 'dark' : 'light'}`}>
        <div className="dollar-header">
          <DollarSign className="dollar-icon" size={24} />
          <h3 className="dollar-bank">{rate.bank}</h3>
        </div>
        
        <div className="dollar-rates">
          <div className="rate-box buy">
            <span className="rate-label">Compra</span>
            <span className="rate-value">${rate.buy.toFixed(2)}</span>
          </div>
          <div className="rate-divider" />
          <div className="rate-box sell">
            <span className="rate-label">Venta</span>
            <span className="rate-value">${rate.sell.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="dollar-footer">
          <span className="update-time">
            Actualizado: {new Date(rate.lastUpdate).toLocaleTimeString('es-AR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
    );
  };

  // Componente de tarjeta de cripto
  const CryptoCard = ({ crypto }) => {
    const isPositive = crypto.change24h >= 0;
    
    return (
      <div className={`crypto-card ${darkMode ? 'dark' : 'light'}`}>
        <div className="crypto-header">
          <div className="crypto-title">
            <img src={crypto.image} alt={crypto.name} className="crypto-logo" />
            <div>
              <h3 className="crypto-name">{crypto.name}</h3>
              <span className="crypto-symbol">{crypto.symbol.toUpperCase()}</span>
            </div>
          </div>
          <div className={`variation-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(crypto.change24h).toFixed(2)}%
          </div>
        </div>
        
        <div className="crypto-price">
          ${crypto.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        
        <div className="crypto-stats">
          <div className="stat">
            <span className="stat-label">Cap. Mercado</span>
            <span className="stat-value">${(crypto.marketCap / 1000000000).toFixed(1)}B</span>
          </div>
          <div className="stat">
            <span className="stat-label">Vol. 24h</span>
            <span className="stat-value">${(crypto.volume24h / 1000000000).toFixed(1)}B</span>
          </div>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={100}>
            <LineChart data={crypto.chartData}>
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke={isPositive ? '#10b981' : '#ef4444'} 
                strokeWidth={2}
                dot={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`dashboard ${darkMode ? 'dark-mode' : 'light-mode'}`}>
        <div className="loading-container">
          <RefreshCw className="loading-spinner" size={48} />
          <p className="loading-text">Cargando datos financieros...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`dashboard ${darkMode ? 'dark-mode' : 'light-mode'}`}>
        <div className="error-container">
          <p className="error-text">Error: {error}</p>
          <button onClick={fetchData} className="retry-button">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`dashboard ${darkMode ? 'dark-mode' : 'light-mode'}`}>
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="brand">
            <div className="logo-circle" />
            <h1 className="app-title">Mercado ARG</h1>
            <span className="app-subtitle">Datos en tiempo real</span>
          </div>
          
          <div className="header-actions">
            <button 
              onClick={() => setSelectedCurrency(selectedCurrency === 'USD' ? 'ARS' : 'USD')}
              className="currency-toggle"
            >
              {selectedCurrency}
            </button>
            
            <button onClick={fetchData} className="refresh-button">
              <RefreshCw size={20} />
            </button>
            
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className="theme-toggle"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
        
        <div className="last-update">
          Última actualización: {lastUpdate.toLocaleTimeString('es-AR', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-content">
        {/* Bonos Section */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Bonos Soberanos</h2>
            <span className="section-count">{bonds.length} instrumentos</span>
          </div>
          <div className="bonds-grid">
            {bonds.map(bond => (
              <BondCard key={bond.ticker} bond={bond} />
            ))}
          </div>
        </section>

        {/* Dólar Section */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Cotización del Dólar</h2>
            <span className="section-count">{dollarRates.length} bancos</span>
          </div>
          <div className="dollar-grid">
            {dollarRates.map(rate => (
              <DollarCard key={rate.bank} rate={rate} />
            ))}
          </div>
        </section>

        {/* Criptomonedas Section */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Criptomonedas</h2>
            <span className="section-count">Top 3</span>
          </div>
          <div className="crypto-grid">
            {cryptos.map(crypto => (
              <CryptoCard key={crypto.id} crypto={crypto} />
            ))}
          </div>
        </section>
      </main>

      {/* Estilos */}
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Outfit:wght@300;400;500;600;700&display=swap');

        .dashboard {
          min-height: 100vh;
          font-family: 'Outfit', sans-serif;
          transition: all 0.3s ease;
        }

        .dark-mode {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #e2e8f0;
        }

        .light-mode {
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          color: #1e293b;
        }

        /* Header */
        .dashboard-header {
          padding: 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(15, 23, 42, 0.8);
        }

        .light-mode .dashboard-header {
          background: rgba(248, 250, 252, 0.8);
          border-bottom: 1px solid rgba(0,0,0,0.1);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1400px;
          margin: 0 auto;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .logo-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .app-title {
          font-family: 'Space Mono', monospace;
          font-size: 1.75rem;
          font-weight: 700;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .app-subtitle {
          font-size: 0.875rem;
          color: #94a3b8;
          font-weight: 300;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .currency-toggle,
        .refresh-button,
        .theme-toggle {
          padding: 0.75rem 1.25rem;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05);
          color: #e2e8f0;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Space Mono', monospace;
          font-weight: 600;
        }

        .light-mode .currency-toggle,
        .light-mode .refresh-button,
        .light-mode .theme-toggle {
          background: rgba(0,0,0,0.05);
          border: 1px solid rgba(0,0,0,0.1);
          color: #1e293b;
        }

        .currency-toggle:hover,
        .refresh-button:hover,
        .theme-toggle:hover {
          background: rgba(59, 130, 246, 0.2);
          border-color: #3b82f6;
          transform: translateY(-2px);
        }

        .refresh-button {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .last-update {
          text-align: center;
          margin-top: 1rem;
          font-size: 0.875rem;
          color: #94a3b8;
          font-family: 'Space Mono', monospace;
        }

        /* Main Content */
        .dashboard-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }

        .section {
          margin-bottom: 3rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 600;
          font-family: 'Space Mono', monospace;
        }

        .section-count {
          font-size: 0.875rem;
          color: #94a3b8;
          padding: 0.5rem 1rem;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 20px;
          font-family: 'Space Mono', monospace;
        }

        /* Grids */
        .bonds-grid,
        .crypto-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
        }

        .dollar-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        /* Cards */
        .bond-card,
        .dollar-card,
        .crypto-card {
          padding: 1.5rem;
          border-radius: 16px;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.1);
          animation: fadeIn 0.5s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .bond-card.dark,
        .dollar-card.dark,
        .crypto-card.dark {
          background: rgba(30, 41, 59, 0.6);
        }

        .bond-card.light,
        .dollar-card.light,
        .crypto-card.light {
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(0,0,0,0.1);
        }

        .bond-card:hover,
        .dollar-card:hover,
        .crypto-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.3);
          border-color: #3b82f6;
        }

        /* Bond Card */
        .bond-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .bond-ticker {
          font-family: 'Space Mono', monospace;
          font-size: 1.25rem;
          font-weight: 700;
          color: #3b82f6;
        }

        .bond-name {
          font-size: 0.875rem;
          color: #94a3b8;
          margin-top: 0.25rem;
        }

        .variation-badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.5rem 0.75rem;
          border-radius: 8px;
          font-family: 'Space Mono', monospace;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .variation-badge.positive {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .variation-badge.negative {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .bond-metrics {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }

        .metric {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .metric-label {
          font-size: 0.75rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .metric-value {
          font-family: 'Space Mono', monospace;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .chart-container {
          margin-top: 1rem;
        }

        /* Dollar Card */
        .dollar-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .dollar-icon {
          color: #10b981;
        }

        .dollar-bank {
          font-family: 'Space Mono', monospace;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .dollar-rates {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .rate-box {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .rate-label {
          font-size: 0.75rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .rate-value {
          font-family: 'Space Mono', monospace;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .rate-box.buy .rate-value {
          color: #10b981;
        }

        .rate-box.sell .rate-value {
          color: #3b82f6;
        }

        .rate-divider {
          width: 1px;
          height: 40px;
          background: rgba(255,255,255,0.1);
        }

        .dollar-footer {
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .update-time {
          font-size: 0.75rem;
          color: #94a3b8;
          font-family: 'Space Mono', monospace;
        }

        /* Crypto Card */
        .crypto-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .crypto-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .crypto-logo {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .crypto-name {
          font-size: 1.125rem;
          font-weight: 600;
        }

        .crypto-symbol {
          font-size: 0.875rem;
          color: #94a3b8;
          font-family: 'Space Mono', monospace;
        }

        .crypto-price {
          font-family: 'Space Mono', monospace;
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .crypto-stats {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .stat-label {
          font-size: 0.75rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-value {
          font-family: 'Space Mono', monospace;
          font-size: 1rem;
          font-weight: 600;
        }

        /* Loading & Error States */
        .loading-container,
        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          gap: 1.5rem;
        }

        .loading-spinner {
          color: #3b82f6;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .loading-text {
          font-family: 'Space Mono', monospace;
          font-size: 1.125rem;
          color: #94a3b8;
        }

        .error-text {
          font-size: 1.125rem;
          color: #ef4444;
          font-family: 'Space Mono', monospace;
        }

        .retry-button {
          padding: 1rem 2rem;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          font-family: 'Space Mono', monospace;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .retry-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(59, 130, 246, 0.4);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .dashboard-header {
            padding: 1rem;
          }

          .header-content {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            width: 100%;
            justify-content: center;
          }

          .dashboard-content {
            padding: 1rem;
          }

          .bonds-grid,
          .dollar-grid,
          .crypto-grid {
            grid-template-columns: 1fr;
          }

          .app-title {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default FinancialDashboard;
