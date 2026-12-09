
function AnalyticsPanel() {
  const models = [
    { name: '3D-CNN', accuracy: 99.90, f1: 98.04 },
    { name: 'Hybrid V2', accuracy: 100, f1: 100 }
  ]

  const totalPixels = 64 * 64
  const stressedPixels = 793
  const healthyPixels = 3303
  const stressCoverage = (stressedPixels / totalPixels) * 100

  return (
    <div className="analytics-page">

      <section className="metrics-grid">
        <div className="metric-card">
          <p>Hybrid V2 Accuracy</p>
          <h2>100%</h2>
          <span>Synthetic test dataset</span>
        </div>

        <div className="metric-card">
          <p>Test Samples</p>
          <h2>1,024</h2>
          <span>Spatially separated test set</span>
        </div>

        <div className="metric-card">
          <p>Synthetic Stress Pixels</p>
          <h2>{stressedPixels.toLocaleString()}</h2>
          <span>Demonstration mask</span>
        </div>

        <div className="metric-card">
          <p>Stress-labelled Coverage</p>
          <h2>{stressCoverage.toFixed(2)}%</h2>
          <span>Of synthetic 64 × 64 image</span>
        </div>
      </section>

      <section className="panel">
        <h3>Model Performance Comparison</h3>
        <p>Evaluation on the same spatially separated test set</p>

        {models.map((model) => (
          <div className="analytics-model" key={model.name}>
            <h4>{model.name}</h4>

            <div className="analytics-label">
              <span>Accuracy</span>
              <strong>{model.accuracy.toFixed(2)}%</strong>
            </div>
            <div className="analytics-track">
              <div
                className="analytics-fill"
                style={{ width: `${model.accuracy}%` }}
              />
            </div>

            <div className="analytics-label">
              <span>F1-score</span>
              <strong>{model.f1.toFixed(2)}%</strong>
            </div>
            <div className="analytics-track">
              <div
                className="analytics-fill"
                style={{ width: `${model.f1}%` }}
              />
            </div>
          </div>
        ))}
      </section>

<section className="panel">
  <h3>Detailed Model Evaluation</h3>
  <p>Comparison of four classification metrics</p>

  <div className="analytics-model">
    <h4>3D-CNN</h4>
    {[
      { name: 'Accuracy', value: 99.90 },
      { name: 'Precision', value: 100 },
      { name: 'Recall', value: 96.15 },
      { name: 'F1-score', value: 98.04 }
    ].map((metric) => (
      <div key={metric.name}>
        <div className="analytics-label">
          <span>{metric.name}</span>
          <strong>{metric.value.toFixed(2)}%</strong>
        </div>
        <div className="analytics-track">
          <div
            className="analytics-fill"
            style={{ width: `${metric.value}%` }}
          />
        </div>
      </div>
    ))}
  </div>

  <div className="analytics-model">
    <h4>Hybrid V2</h4>
    {[
      { name: 'Accuracy', value: 100 },
      { name: 'Precision', value: 100 },
      { name: 'Recall', value: 100 },
      { name: 'F1-score', value: 100 }
    ].map((metric) => (
      <div key={metric.name}>
        <div className="analytics-label">
          <span>{metric.name}</span>
          <strong>{metric.value.toFixed(2)}%</strong>
        </div>
        <div className="analytics-track">
          <div
            className="analytics-fill"
            style={{ width: `${metric.value}%` }}
          />
        </div>
      </div>
    ))}
  </div>

  <p className="heatmap-note">
    Evaluation results are based on synthetic demonstration data
    and a spatially separated test set.
  </p>
</section>

      <section className="panel">
        <h3>Synthetic Pixel Distribution</h3>
        <p>Class distribution in the 64 × 64 demonstration mask</p>

        <div className="analytics-label">
          <span>Healthy-labelled pixels</span>
          <strong>{healthyPixels.toLocaleString()} (80.64%)</strong>
        </div>
        <div className="analytics-track">
          <div className="analytics-healthy" style={{ width: '80.64%' }} />
        </div>

        <div className="analytics-label">
          <span>Stress-labelled pixels</span>
          <strong>{stressedPixels.toLocaleString()} (19.36%)</strong>
        </div>
        <div className="analytics-track">
          <div className="analytics-fill" style={{ width: '19.36%' }} />
        </div>

        <p className="heatmap-note">
          These are synthetic demonstration labels, not verified
          chemical anomalies or real-world disease detections.
          Physical farm acreage is not available.
        </p>
      </section>

    </div>
  )
}

export default AnalyticsPanel
