
function AreaAnalysis() {
  const totalPixels = 352 * 48
  const validPixels = 1484
  const backgroundPixels = totalPixels - validPixels

  const validPercentage = (validPixels / totalPixels) * 100
  const backgroundPercentage = (backgroundPixels / totalPixels) * 100

  return (
    <section className="panel area-analysis">
      <div className="panel-heading">
        <div>
          <h3>Pixel Coverage & Area Analysis</h3>
          <p>Valid and background pixel distribution</p>
        </div>
        <span className="tag">PC1</span>
      </div>

      <div className="area-summary">
        <div className="area-stat">
          <strong>{validPixels.toLocaleString()}</strong>
          <span>Valid Pixels</span>
        </div>
        <div className="area-stat">
          <strong>{totalPixels.toLocaleString()}</strong>
          <span>Total Pixels</span>
        </div>
        <div className="area-stat">
          <strong>{validPercentage.toFixed(2)}%</strong>
          <span>Valid Pixel Coverage</span>
        </div>
        <div className="area-stat">
          <strong>{backgroundPercentage.toFixed(2)}%</strong>
          <span>Background Coverage</span>
        </div>
      </div>

      <div className="area-bar">
        <div
          className="area-valid"
          style={{ width: `${validPercentage}%` }}
        />
        <div
          className="area-background"
          style={{ width: `${backgroundPercentage}%` }}
        />
      </div>

      <div className="area-legend">
        <span>● Valid pixels</span>
        <span>● Background pixels</span>
      </div>

      <p className="heatmap-note">
        Physical area in hectares cannot yet be calculated because
        verified geographic coordinates and pixel ground resolution
        are unavailable.
      </p>
    </section>
  )
}

export default AreaAnalysis
