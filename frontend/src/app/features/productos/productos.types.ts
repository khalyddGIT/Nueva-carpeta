export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  stock_minimo: number;
  categoria_id: number;
  categoria_nombre?: string;
  imagen?: string;
  empresa_id: number;
  activo: boolean;
  created_at?: string;
  vencimiento?: string;
}
