
import { useState } from 'react'
import './StressDetection.css'

const API_BASE_URL = "https://stunning-chainsaw-7vp76g7544q6fx756-8000.app.github.dev"

function StressDetection() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const handleFile = (selectedFile) => {
    if (!selectedFile) return

    const extension = selectedFile.name.split('.').pop().toLowerCase()

    if (!['h5', 'hdf5'].includes(extension)) {
      setError('Please select a valid HDF5 (.h5 or .hdf5) file.')
      setFile(null)
      setResult(null)
      return
    }

    setFile(selectedFile)
    setResult(null)
    setError('')
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a hyperspectral file first.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Prediction request failed.')
      }

     setResult(data.results)

window.dispatchEvent(
  new CustomEvent('terraspectra:stress-result', {
    detail: data.results
  })
)
    } catch (err) {
      setError(
        `${err.message}. Check that the FastAPI server is running and port 8000 is accessible.`
      )
    } finally {
      setLoading(false)
    }
  }

  const healthyCount = result?.class_counts?.Healthy ?? 0
  const stressedCount =
    result?.class_counts?.['Illustrative stressed crop'] ?? 0

  const total = result?.total_pixels ?? 0
  const healthyPercent = total ? (healthyCount / total) * 100 : 0
  const stressedPercent = total ? (stressedCount / total) * 100 : 0

  return (
    <section className="stress-page">
      <div className="stress-intro">
        <div>
          <p className="stress-eyebrow">TERRASPECTRA AI ANALYSIS</p>
          <h2>Crop Stress Detection</h2>
          <p>
            Upload hyperspectral data and analyze pixel-level
            healthy and illustrative stressed crop predictions.
          </p>
        </div>
        <div className="stress-icon">🌱</div>
      </div>

      <div className="stress-upload panel">
        <div className="stress-section-heading">
          <div>
            <h3>Hyperspectral Data Upload</h3>
            <p>Supported formats: HDF5 (.h5, .hdf5)</p>
          </div>
          <span className="tag">HYBRID V2 MODEL</span>
        </div>

        <label
          className={`stress-dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            handleFile(event.dataTransfer.files[0])
          }}
        >
          <input
            type="file"
            accept=".h5,.hdf5"
            onChange={(event) => handleFile(event.target.files[0])}
          />
          <span className="upload-icon">📂</span>
          <strong>Drag and drop your HDF5 file here</strong>
          <span>or click to browse files</span>
        </label>

        {file && (
          <div className="selected-file">
            <span>📄 {file.name}</span>
            <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
          </div>
        )}

        {error && <p className="stress-error">{error}</p>}

        <button
          className="stress-submit"
          onClick={handleUpload}
          disabled={!file || loading}
        >
          {loading ? 'Analyzing hyperspectral data...' : 'Run Stress Detection'}
        </button>
      </div>

      {loading && (
        <div className="panel stress-loading">
          Processing spectral patches through Hybrid V2...
        </div>
      )}

      {result && (
        <>
          <div className="stress-results-heading">
            <div>
              <h3>Prediction Results</h3>
              <p>Model: {result.model}</p>
            </div>
            <span className="stress-success">Analysis completed</span>
          </div>

          <div className="stress-metrics">
            <div className="panel stress-metric">
              <span>Healthy pixels</span>
              <h2>{healthyCount.toLocaleString()}</h2>
              <strong>{healthyPercent.toFixed(2)}%</strong>
            </div>

            <div className="panel stress-metric">
              <span>Illustrative stressed pixels</span>
              <h2>{stressedCount.toLocaleString()}</h2>
              <strong>{stressedPercent.toFixed(2)}%</strong>
            </div>

            <div className="panel stress-metric">
              <span>Total pixels analyzed</span>
              <h2>{total.toLocaleString()}</h2>
              <strong>{result.width} × {result.height}</strong>
            </div>
          </div>

          <div className="panel stress-map-panel">
            <h3>Pixel-Level Prediction Map</h3>
            <p>
              Green represents healthy predictions.
              Orange represents illustrative stressed predictions.
            </p>

            <div
              className="stress-prediction-map"
              style={{
                gridTemplateColumns: `repeat(${result.width}, minmax(0, 1fr))`,
              }}
            >
              {result.predictions.flatMap((row, rowIndex) =>
                row.map((prediction, colIndex) => (
                  <span
                    key={`${rowIndex}-${colIndex}`}
                    className={prediction === 1 ? 'stressed-pixel' : 'healthy-pixel'}
                    title={`Row ${rowIndex + 1}, Column ${colIndex + 1}: ${
                      prediction === 1 ? 'Illustrative stressed' : 'Healthy'
                    }`}
                  />
                ))
              )}
            </div>

            <div className="stress-legend">
              <span><i className="healthy-key" /> Healthy</span>
              <span><i className="stressed-key" /> Illustrative stressed</span>
            </div>
          </div>

          <p className="stress-disclaimer">
            Demonstration using synthetic training data. Predictions are
            experimental and are not validated for real-world crop diagnosis.
          </p>
        </>
      )}
    </section>
  )
}

export default StressDetection
