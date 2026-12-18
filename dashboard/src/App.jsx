import CultivarResults from './CultivarResults'
import { useState } from 'react'
import FarmMap from './FarmMap'
import './App.css'
import WheatDiseaseResults from './WheatDiseaseResults'
import SpectralAnalysis from './SpectralAnalysis'
import DiseaseMonitoring from './DiseaseMonitoring'
import AnalyticsPanel from './AnalyticsPanel'
import StressDetection from './StressDetection'
import SpectralDataVisualization from './SpectralDataVisualization'
import MapboxFarmMap from './MapboxFarmMap'
import Farm3DMap from './Farm3DMap'
function App() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [mapProvider, setMapProvider] = useState('leaflet')
  const metrics = [
    { title: 'Hyperspectral Images', value: '99', detail: 'Images inspected' },
    { title: 'Spectral Bands', value: '204', detail: 'Bands per image' },
    { title: 'PCA Components', value: '20', detail: 'Reduced dimensions' },
    { title: 'Valid Pixels', value: '18.16%', detail: 'Sample image 02392' },
  ]

  const tabs = [
  'Overview',
  'Farm Map',
  'Spectral Analysis',
  'Disease Monitoring',
  'Model Performance',
  'Analytics Panel',
 'Spectral Data Visualization',
  'Cultivar Classification',
  'Wheat Disease Explainability',
  'Stress Detection'
]

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <div>
            <h2>TerraSpectra</h2>
            <span>HYPERSPECTRAL AI</span>
          </div>
        </div>

        <p className="menu-heading">WORKSPACE</p>

        <nav>
          {tabs.map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? 'nav-item active' : 'nav-item'}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>PROJECT STATUS</span>
          <p>Development in progress</p>
          <div className="status-dot">● Online</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">TerraSpectra / Dashboard</p>
            <h1>{activeTab}</h1>
          </div>
          <div className="profile">
            <span>Research Workspace</span>
            <div className="avatar">TS</div>
          </div>
        </header>

      
{activeTab === 'Farm Map' && (
  <section className="panel farm-map-panel">
    <div className="panel-heading">
      <div>
        <h3>Farm Geographical Map</h3>
        <p>Interactive satellite map with farm boundaries and prediction points</p>
      </div>
      <span className="tag">
      {mapProvider === '3d'
  ? '3D DECK.GL + MAPLIBRE'
  : mapProvider === 'mapbox'
    ? 'MAPBOX + GEOJSON'
    : 'DECK.GL + LEAFLET'}
      </span>
    </div>

    <div style={{
      display: 'flex',
      gap: '10px',
      marginTop: '18px',
      marginBottom: '16px'
    }}>
      <button
        onClick={() => setMapProvider('leaflet')}
        className="nav-item"
        style={{
          background: mapProvider === 'leaflet' ? '#25b68a' : '#eef2f7',
          color: mapProvider === 'leaflet' ? '#ffffff' : '#172033'
        }}
      >
        Leaflet Map
      </button>

      <button
        onClick={() => setMapProvider('mapbox')}
        className="nav-item"
        style={{
          background: mapProvider === 'mapbox' ? '#25b68a' : '#eef2f7',
          color: mapProvider === 'mapbox' ? '#ffffff' : '#172033'
        }}
      >
        Mapbox Map
      </button>
      <button
  onClick={() => setMapProvider('3d')}
  className="nav-item"
  style={{
    background: mapProvider === '3d' ? '#25b68a' : '#eef2f7',
    color: mapProvider === '3d' ? '#ffffff' : '#172033'
  }}
>
  3D Farm Map
</button>
    </div>
{mapProvider === 'leaflet' ? (
  <FarmMap />
) : mapProvider === 'mapbox' ? (
  <MapboxFarmMap />
) : (
  <Farm3DMap />
)}
  </section>
)}
 {activeTab === 'Model Performance' && (                                                 
  <section className="model-performance">
   
<div className="panel trait-summary-panel">
  <h3>Plant Trait Prediction Results</h3>
  <p>Random Forest performance across eight plant traits</p>

  <div className="trait-chart">
    {[
      { name: 'Fertilizer', score: 80.53 },
      { name: 'GrainWeight', score: 71.33 },
      { name: 'Sheriff', score: 69.58 },
      { name: 'PhiPS2', score: 55.05 },
      { name: 'Rembrandt', score: 50.90 },
      { name: 'Kvium', score: 35.59 },
      { name: 'Heerup', score: 29.05 },
      { name: 'Gsw', score: 24.28 },
    ].map((trait) => (
      <div className="trait-bar-row" key={trait.name}>
        <span>{trait.name}</span>
        <div className="trait-bar-track">
          <div
            className="trait-bar-fill"
            style={{ width: `${trait.score}%` }}
          />
        </div>
        <strong>{trait.score.toFixed(1)}%</strong>
      </div>
    ))}
  </div>

  <p className="trait-chart-note">
    Best performing target: Fertilizer · R² = 0.8053
  </p>
</div>
    <div className="panel">
      <h3>R² Score Comparison</h3>
      <img src="/images/r2_comparison.png" alt="R2 comparison" />
    </div>

    <div className="panel">
      <h3>MAE Comparison</h3>
      <img src="/images/mae_comparison.png" alt="MAE comparison" />
    </div>

    <div className="panel">
      <h3>RMSE Comparison</h3>
      <img src="/images/rmse_comparison.png" alt="RMSE comparison" />
    </div>
  </section>
)}

{activeTab === 'Spectral Analysis' && (
  <SpectralAnalysis />
)}
{activeTab === 'Disease Monitoring' && (
  <DiseaseMonitoring />
)}
{activeTab === 'Analytics Panel' && (
  <AnalyticsPanel />
)}
{activeTab === 'Spectral Data Visualization' && (
  <SpectralDataVisualization />
)}
{activeTab === 'Cultivar Classification' && (
  <CultivarResults />
)}
{activeTab === 'Wheat Disease Explainability' && (
  <WheatDiseaseResults />
)}
{activeTab === 'Stress Detection' && (
  <StressDetection />
)}

        {activeTab === 'Overview' && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">HYPERSPECTRAL CROP INTELLIGENCE</p>
                <h2>Monitor crop health with spectral insights.</h2>
                <p>
                  Explore hyperspectral data, analyze spectral patterns,
                  and monitor crop stress indicators.
                </p>
              </div>
              <div className="welcome-symbol">🌱</div>
            </section>

            <section className="metrics-grid">
              {metrics.map((metric) => (
                <div className="metric-card" key={metric.title}>
                  <p>{metric.title}</p>
                  <h2>{metric.value}</h2>
                  <span>{metric.detail}</span>
                </div>
              ))}
            </section>

            <section className="content-grid">
              <div className="panel analysis-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Hyperspectral Analysis</h3>
                    <p>Current dataset processing summary</p>
                  </div>
                  <span className="tag">PCA</span>
                </div>

                <div className="analysis-placeholder pca-display">
                  <img
                    src="/images/pca_components.png"
                    alt="Hyperspectral PCA Components"
                  />
                  <p>Principal Component Analysis</p>
                  <span>20 components · Image 02392</span>
                </div>
              </div>
            </section>

            <footer className="dashboard-footer">
              TerraSpectra · Hyperspectral Crop Monitoring · Development Version
            </footer>
          </>
        )}
      </main>
    </div>
  )
}

export default App
