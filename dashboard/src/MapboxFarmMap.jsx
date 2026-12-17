
import { useMemo, useState } from 'react'
import Map, {
  Source,
  Layer,
  NavigationControl,
  Popup
} from 'react-map-gl/mapbox'

import 'mapbox-gl/dist/mapbox-gl.css'
import farmGeoJson from './data/farm_boundaries.geojson?raw'
import diseaseGeoJson from './data/disease_predictions.geojson?raw'
import './MapboxFarmMap.css'

const farmData = JSON.parse(farmGeoJson)
const diseaseData = JSON.parse(diseaseGeoJson)

const diseaseColors = {
  BrownRust: '#e63946',
  Healthy: '#2a9d8f',
  Septoria: '#f4a261',
  YellowRust: '#e9c46a',
  Mildew: '#8e44ad'
}

function MapboxFarmMap() {
  const [selectedFeature, setSelectedFeature] = useState(null)

  const token = import.meta.env.VITE_MAPBOX_TOKEN

  const diseaseLayer = useMemo(() => ({
    id: 'disease-prediction-points',
    type: 'circle',
    paint: {
      'circle-radius': 8,
      'circle-color': [
        'match',
        ['get', 'disease'],
        'BrownRust', diseaseColors.BrownRust,
        'Healthy', diseaseColors.Healthy,
        'Septoria', diseaseColors.Septoria,
        'YellowRust', diseaseColors.YellowRust,
        'Mildew', diseaseColors.Mildew,
        '#808080'
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': '#ffffff'
    }
  }), [])

  if (!token) {
    return <p>Mapbox token is not configured.</p>
  }

  return (
    <div className="mapbox-farm-wrapper">
      <Map
        initialViewState={{
          longitude: 75.734,
          latitude: 30.9941,
          zoom: 15
        }}
        mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
        mapboxAccessToken={token}
        style={{ width: '100%', height: '460px' }}
        interactiveLayerIds={['disease-prediction-points']}
        onClick={(event) => {
          const feature = event.features?.[0]

          if (feature) {
            setSelectedFeature({
              longitude: event.lngLat.lng,
              latitude: event.lngLat.lat,
              properties: feature.properties
            })
          } else {
            setSelectedFeature(null)
          }
        }}
      >
        <NavigationControl position="top-right" />

        <Source id="farm-boundary" type="geojson" data={farmData}>
          <Layer
            id="farm-boundary-fill"
            type="fill"
            paint={{
              'fill-color': '#25b68a',
              'fill-opacity': 0.25
            }}
          />
          <Layer
            id="farm-boundary-outline"
            type="line"
            paint={{
              'line-color': '#147855',
              'line-width': 3
            }}
          />
        </Source>

        <Source
          id="disease-predictions"
          type="geojson"
          data={diseaseData}
        >
          <Layer {...diseaseLayer} />
        </Source>

        {selectedFeature && (
          <Popup
            longitude={selectedFeature.longitude}
            latitude={selectedFeature.latitude}
            onClose={() => setSelectedFeature(null)}
            closeOnClick={false}
          >
            <strong>
              {selectedFeature.properties.prediction_id}
            </strong>
            <p>
              Class: {selectedFeature.properties.disease}
            </p>
            <p>
              Confidence: {
                (Number(selectedFeature.properties.confidence) * 100).toFixed(0)
              }%
            </p>
            <p>Source: Synthetic demonstration</p>
          </Popup>
        )}
      </Map>

      <p className="mapbox-note">
        Demonstration farm boundary and prediction points.
        These are synthetic coordinates, not verified GPS detections.
      </p>
    </div>
  )
}

export default MapboxFarmMap
