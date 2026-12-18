
import { useMemo, useState, useEffect } from 'react'
import Map, { NavigationControl, Popup } from 'react-map-gl/maplibre'
import { GeoJsonLayer, ScatterplotLayer } from '@deck.gl/layers'
import { DeckGL } from '@deck.gl/react'

import 'maplibre-gl/dist/maplibre-gl.css'
import farmGeoJson from './data/farm_boundaries.geojson?raw'
import diseaseGeoJson from './data/disease_predictions.geojson?raw'
import './Farm3DMap.css'

const farmData = JSON.parse(farmGeoJson)
const diseaseData = JSON.parse(diseaseGeoJson)

const colors = {
  BrownRust: [230, 57, 70],
  Healthy: [42, 157, 143],
  Septoria: [244, 162, 97],
  YellowRust: [233, 196, 106],
  Mildew: [142, 68, 173]
}

const satelliteStyle = {
  version: 8,
  sources: {
    esri: {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      attribution: 'Tiles © Esri'
    }
  },
  layers: [
    {
      id: 'esri-satellite',
      type: 'raster',
      source: 'esri',
      minzoom: 0,
      maxzoom: 19
    }
  ]
}

const initialView = {
  longitude: 75.734,
  latitude: 30.9941,
  zoom: 16,
  pitch: 55,
  bearing: -20
}

function Farm3DMap() {
  const [viewState, setViewState] = useState(initialView)
  const [selected, setSelected] = useState(null)
  const [stressResult, setStressResult] = useState(null)
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.65)

  // Receive predictions from the Stress Detection component.
  useEffect(() => {
    const handleStressResult = (event) => {
      setStressResult(event.detail)
      setSelected(null)
    }

    window.addEventListener(
      'terraspectra:stress-result',
      handleStressResult
    )

    return () => {
      window.removeEventListener(
        'terraspectra:stress-result',
        handleStressResult
      )
    }
  }, [])

  // Convert every model prediction into a geographic pixel cell.
  const pixelHeatmap = useMemo(() => {
    if (!stressResult?.predictions) return null

    const { predictions, confidence, width, height } = stressResult

    if (
      !Array.isArray(predictions) ||
      !width ||
      !height ||
      predictions.length !== height
    ) {
      return null
    }

    const west = 75.7325
    const east = 75.7355
    const south = 30.9932
    const north = 30.9950

    const cellWidth = (east - west) / width
    const cellHeight = (north - south) / height

    const features = []

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const classId = predictions[row][col]

        const x1 = west + col * cellWidth
        const x2 = x1 + cellWidth
        const y1 = north - row * cellHeight
        const y2 = y1 - cellHeight

        features.push({
          type: 'Feature',
          properties: {
            row,
            col,
            classId,
            confidence: confidence?.[row]?.[col] ?? null,
            longitude: (x1 + x2) / 2,
            latitude: (y1 + y2) / 2
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [x1, y1],
              [x2, y1],
              [x2, y2],
              [x1, y2],
              [x1, y1]
            ]]
          }
        })
      }
    }

    return {
      type: 'FeatureCollection',
      features
    }
  }, [stressResult])

  // Display farm boundary, heatmap and disease markers.
  const layers = useMemo(() => [
    new GeoJsonLayer({
      id: 'farm-3d-boundary',
      data: farmData,
      filled: true,
      stroked: true,
      extruded: false,
      getFillColor: [37, 182, 138, 20],
      getLineColor: [20, 120, 85, 255],
      getLineWidth: 5,
      lineWidthMinPixels: 3,
      pickable: false
    }),

    new GeoJsonLayer({
      id: 'stress-pixel-heatmap',
      data: pixelHeatmap || {
        type: 'FeatureCollection',
        features: []
      },
      visible: Boolean(pixelHeatmap),
      filled: true,
      stroked: false,
      pickable: true,
      getFillColor: feature =>
        feature.properties.classId === 0
          ? [35, 190, 90, Math.round(heatmapOpacity * 255)]
          : [245, 105, 35, Math.round(heatmapOpacity * 255)],
      onClick: info => {
        if (info.object) {
          setSelected(info.object)
        }
      }
    }),

    new ScatterplotLayer({
      id: 'farm-disease-markers',
      data: pixelHeatmap ? [] : diseaseData.features,
      getPosition: d => d.geometry.coordinates,
      getRadius: 7,
      radiusUnits: 'meters',
      radiusMinPixels: 6,
      radiusMaxPixels: 14,
      getFillColor: d =>
        colors[d.properties.disease] || [128, 128, 128],
      getLineColor: [255, 255, 255, 255],
      lineWidthMinPixels: 2,
      stroked: true,
      filled: true,
      pickable: true,
      autoHighlight: true,
      highlightColor: [255, 255, 255, 100],
      onClick: info => {
        if (info.object) {
          setSelected(info.object)
        }
      }
    })
  ], [pixelHeatmap, heatmapOpacity])

  const resetView = () => {
    setViewState({ ...initialView })
    setSelected(null)
  }

  const selectedProperties = selected?.properties
  const isPixelSelected =
    selectedProperties &&
    selectedProperties.classId !== undefined

  const selectedLongitude = isPixelSelected
    ? selectedProperties.longitude
    : selected?.geometry?.coordinates?.[0]

  const selectedLatitude = isPixelSelected
    ? selectedProperties.latitude
    : selected?.geometry?.coordinates?.[1]

  return (
    <div className="farm3d-container">

      <div className="farm3d-header">
        <div>
          <h3>3D Farm Visualization</h3>
          <p>Ladhowal Demo Farm · Wheat · Punjab, India</p>
        </div>

        <button onClick={resetView}>
          Reset View
        </button>
      </div>

      {pixelHeatmap && (
        <div className="heatmap-controls">
          <label htmlFor="heatmap-opacity">
            Heatmap Opacity: {Math.round(heatmapOpacity * 100)}%
          </label>

          <input
            id="heatmap-opacity"
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={heatmapOpacity}
            onChange={event =>
              setHeatmapOpacity(Number(event.target.value))
            }
          />

          <span>
            Showing {pixelHeatmap.features.length.toLocaleString()} predicted pixels
          </span>
        </div>
      )}

      <div className="farm3d-map">
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          mapStyle={satelliteStyle}
          style={{ width: '100%', height: '560px' }}
        >
          <NavigationControl position="top-right" />

          <DeckGL
            viewState={viewState}
            controller={false}
            layers={layers}
          />

          {selected && (
            <Popup
              longitude={selectedLongitude}
              latitude={selectedLatitude}
              closeButton
              closeOnClick={false}
              onClose={() => setSelected(null)}
              anchor="top"
            >
              <div className="farm3d-popup">

                {isPixelSelected ? (
                  <>
                    <strong>Crop Health Pixel</strong>
                    <p>
                      Row: {selectedProperties.row + 1},
                      Column: {selectedProperties.col + 1}
                    </p>
                    <p>
                      Class: {
                        selectedProperties.classId === 0
                          ? 'Healthy'
                          : 'Illustrative stressed crop'
                      }
                    </p>
                    <p>
                      Confidence: {
                        selectedProperties.confidence == null
                          ? 'Not available'
                          : `${(selectedProperties.confidence * 100).toFixed(1)}%`
                      }
                    </p>
                  </>
                ) : (
                  <>
                    <strong>
                      {selectedProperties.prediction_id}
                    </strong>
                    <p>
                      Disease: {selectedProperties.disease}
                    </p>
                    <p>
                      Confidence: {
                        (selectedProperties.confidence * 100).toFixed(0)
                      }%
                    </p>
                  </>
                )}

                <small>Synthetic demonstration data</small>
              </div>
            </Popup>
          )}
        </Map>
      </div>

      <div className="farm3d-legend">
        <strong>
          {pixelHeatmap ? 'Crop Health Heatmap' : 'Prediction Legend'}
        </strong>

        {pixelHeatmap ? (
          <>
            <span>
              <i style={{ background: 'rgb(35, 190, 90)' }} />
              Healthy
            </span>
            <span>
              <i style={{ background: 'rgb(245, 105, 35)' }} />
              Illustrative stressed crop
            </span>
          </>
        ) : (
          Object.entries(colors).map(([name, color]) => (
            <span key={name}>
              <i style={{
                background: `rgb(${color.join(',')})`
              }} />
              {name}
            </span>
          ))
        )}
      </div>

      {!stressResult && (
        <p className="heatmap-instruction">
          Run Stress Detection to display the pixel-level crop-health heatmap.
        </p>
      )}

      <p className="farm3d-disclaimer">
        Satellite imagery © Esri. Farm boundary and disease predictions
        are synthetic demonstration data. Heatmap pixels are fitted to
        the demonstration boundary because the uploaded HDF5 data does
        not currently contain verified geographic coordinates.
        Predictions are experimental and not validated real-world diagnoses.
      </p>

    </div>
  )
}

export default Farm3DMap
