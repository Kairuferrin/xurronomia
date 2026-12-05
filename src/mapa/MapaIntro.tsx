import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { DATOS } from '../datos/datos';
import { xurro } from '../estado/store';
import { distanciaM } from './distancia';

const BARCELONA: [number, number] = [41.3874, 2.1686];
const FAC = DATOS.facultad.ubicacion;
const FAC_POS: [number, number] = [FAC.lat, FAC.lon];

// Chincheta con la marca, sin imágenes (las de Leaflet rompen con los bundlers).
const ICONO_XURRO = L.divIcon({
  className: 'pin-xurro',
  html: '<span>Xurronomía</span>',
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

const reducirMovimiento = (): boolean =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Vuelo() {
  const mapa = useMap();
  useEffect(() => {
    if (reducirMovimiento()) { mapa.setView(FAC_POS, 17); return; }
    mapa.setView(BARCELONA, 12);
    const t = setTimeout(() => mapa.flyTo(FAC_POS, 17, { duration: 3 }), 400);
    return () => clearTimeout(t);
  }, [mapa]);
  return null;
}

export function MapaIntro({ saliendo }: { saliendo: boolean }) {
  return (
    <div className={`mapa-intro ${saliendo ? 'saliendo' : ''}`}>
      <MapContainer center={BARCELONA} zoom={12} zoomControl={false} className="mapa-leaflet">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" />
        <Vuelo />
        {DATOS.competidores.map((c) => {
          const directa = c.tipo === 'directa';
          const color = directa ? '#c0392b' : '#7f8c8d';
          return (
            <CircleMarker key={c.nombre} center={[c.lat, c.lon]} radius={7}
              pathOptions={{ color: '#fff', weight: 2, fillColor: color, fillOpacity: 0.95 }}>
              <Popup>
                <strong>{c.nombre}</strong><br />
                {c.vende}<br />
                {directa ? 'Competencia directa' : 'Competencia indirecta'} · a {Math.round(distanciaM(FAC, c))} m
              </Popup>
            </CircleMarker>
          );
        })}
        <Marker position={FAC_POS} icon={ICONO_XURRO}>
          <Popup>Xurronomía</Popup>
        </Marker>
      </MapContainer>
      <div className="mapa-cartel">
        <h1>Xurronomía</h1>
        <p>Entre los edificios 690 y 696 · dentro del recinto, con concesión UB</p>
      </div>
      <div className="mapa-botones">
        <button type="button" className="primario" onClick={() => { xurro().terminarIntro(); xurro().setVisita(0); }}>Visita guiada (2 min)</button>
        <button type="button" onClick={() => xurro().terminarIntro()}>Entrar y explorar</button>
      </div>
    </div>
  );
}
