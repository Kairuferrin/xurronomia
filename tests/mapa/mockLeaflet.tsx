import type { ReactNode } from 'react';
import { vi } from 'vitest';

const hijos = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
export const mockLeaflet = {
  MapContainer: hijos, TileLayer: () => null, Marker: hijos, CircleMarker: hijos, Popup: hijos,
  useMap: () => ({ flyTo: vi.fn(), setView: vi.fn() }),
};
