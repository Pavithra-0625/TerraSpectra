
import Heatmap from './Heatmap'
import PixelGrid from './PixelGrid'
import AreaAnalysis from './AreaAnalysis'
import ApiTest from './ApiTest'

function SpectralDataVisualization() {
  return (
    <div className="spectral-data-page">
      <section>
        <Heatmap />
      </section>

      <section>
        <PixelGrid />
      </section>

      <section>
        <AreaAnalysis />
      </section>

      <section>
        <ApiTest />
      </section>

      <p className="heatmap-note">
        Note: These visualizations use project demonstration data
        and mock API responses.
      </p>
    </div>
  )
}

export default SpectralDataVisualization
