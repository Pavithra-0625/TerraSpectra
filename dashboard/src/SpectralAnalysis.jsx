
function SpectralAnalysis() {
  return (
    <div className="spectral-analysis-page">

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Hyperspectral Data Analysis</h3>
            <p>Dimensionality reduction and spectral response analysis</p>
          </div>
          <span className="tag">PCA + SPECTRAL</span>
        </div>

        <div className="heatmap-info">
          <div>
            <strong>220</strong>
            <span>Original Spectral Bands</span>
          </div>
          <div>
            <strong>20</strong>
            <span>PCA Components</span>
          </div>
          <div>
            <strong>48 × 352</strong>
            <span>Sample Image Dimensions</span>
          </div>
          <div>
            <strong>1,484</strong>
            <span>Valid Pixels</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Principal Component Analysis</h3>
            <p>Reduced hyperspectral representation</p>
          </div>
          <span className="tag">20 COMPONENTS</span>
        </div>
        <img
          src="/images/pca_components.png"
          alt="Principal component analysis"
          className="spectral-chart"
        />
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Spectral Signatures</h3>
            <p>Spectral response patterns across wavelengths</p>
          </div>
        </div>
        <img
          src="/images/spectral_signatures.png"
          alt="Spectral signatures"
          className="spectral-chart"
        />
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Sample Band and Valid Pixel Mask</h3>
            <p>Spatial band representation and pixel validity</p>
          </div>
        </div>
        <img
          src="/images/sample_band_and_mask.png"
          alt="Sample spectral band and valid pixel mask"
          className="spectral-chart"
        />
      </section>

      <p className="heatmap-note">
        Note: These visualizations represent hyperspectral data analysis
        and dimensionality reduction, not disease classification.
      </p>

    </div>
  )
}

export default SpectralAnalysis
