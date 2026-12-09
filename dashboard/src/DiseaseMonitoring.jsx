import predictionsGeoJson from './data/disease_predictions.geojson?raw'

const predictions = JSON.parse(predictionsGeoJson)

function DiseaseMonitoring() {
  const records = predictions.features.map((feature) => ({
    id: feature.properties.prediction_id,
    disease: feature.properties.disease,
    confidence: feature.properties.confidence,
    coordinates: feature.geometry.coordinates,
  }))

  const diseaseCount = records.filter(
    (item) => item.disease !== 'Healthy'
  ).length

  const healthyCount = records.filter(
    (item) => item.disease === 'Healthy'
  ).length

  return (
    <div className="disease-monitoring-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Crop Disease Monitoring</h3>
            <p>Demonstration prediction records and confidence levels</p>
          </div>
          <span className="tag">5 RECORDS</span>
        </div>

        <div className="heatmap-info">
          <div>
            <strong>{records.length}</strong>
            <span>Total Prediction Records</span>
          </div>
          <div>
            <strong>{diseaseCount}</strong>
            <span>Disease-labelled Records</span>
          </div>
          <div>
            <strong>{healthyCount}</strong>
            <span>Healthy-labelled Records</span>
          </div>
          <div>
            <strong>
              {Math.round(
                records.reduce((sum, item) => sum + item.confidence, 0)
                / records.length * 100
              )}%
            </strong>
            <span>Mean Prediction Confidence</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Disease Distribution</h3>
            <p>Distribution across the five demonstration records</p>
          </div>
          <span className="tag">5 RECORDS</span>
        </div>

        <div className="disease-distribution">
          <div className="disease-donut">
            <div className="disease-donut-center">
              <strong>5</strong>
              <span>Records</span>
            </div>
          </div>

          <div className="disease-legend">
            {[
              ['BrownRust', '#e45b61'],
              ['Healthy', '#35a58a'],
              ['Septoria', '#e9a15a'],
              ['YellowRust', '#e2c45a'],
              ['Mildew', '#9270b5'],
            ].map(([name, color]) => (
              <div className="disease-legend-item" key={name}>
                <span style={{ background: color }} />
                <strong>{name}</strong>
                <span>1 record (20%)</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Prediction Confidence</h3>
            <p>Confidence values for each demonstration record</p>
          </div>
        </div>

        <div className="disease-confidence-list">
          {records.map((item) => (
            <div className="disease-confidence-item" key={item.id}>
              <div className="disease-confidence-heading">
                <strong>{item.disease}</strong>
                <span>{Math.round(item.confidence * 100)}%</span>
              </div>
              <div className="disease-confidence-track">
                <div
                  className="disease-confidence-fill"
                  style={{ width: `${item.confidence * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Disease Prediction Records</h3>
            <p>Prediction IDs and associated demonstration coordinates</p>
          </div>
        </div>

        <div className="disease-table-wrapper">
          <table className="disease-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Confidence</th>
                <th>Longitude</th>
                <th>Latitude</th>
              </tr>
            </thead>
            <tbody>
              {records.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.disease}</td>
                  <td>{(item.confidence * 100).toFixed(0)}%</td>
                  <td>{item.coordinates[0].toFixed(4)}</td>
                  <td>{item.coordinates[1].toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="heatmap-note">
        Important: All five records are synthetic demonstration predictions.
        They are not verified real-world crop disease detections.
      </p>
    </div>
  )
}

export default DiseaseMonitoring
