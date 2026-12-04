export type Fuente =
  | 'proyecto' | 'derivado' | 'supuesto' | 'entrevista' | 'medido' | 'observado' | 'por-verificar';

export interface Dato<T = number> {
  valor: T;
  fuente: Fuente;
  nota?: string;
}

export type EscenarioId =
  | 'normal' | 'muy-flojo' | 'poca-gente' | 'mucha-afluencia'
  | 'lluvia' | 'calor' | 'examenes' | 'lanzamiento';

export interface EscenarioDef {
  id: EscenarioId;
  nombre: string;
  racionesDia: Dato;
  razon: string;
  clima: 'sol' | 'lluvia' | 'calor';
  transeuntesHora: number;
  regalos: number;
  extraCosteVenta: number;
  cartaEspecial?: 'temporada' | 'kit-examenes';
  semilla: number;
}

export interface Competidor {
  nombre: string;
  tipo: 'directa' | 'indirecta';
  categoria: string;
  lat: number;
  lon: number;
  vende: string;
  precio?: Dato<string>;
}
