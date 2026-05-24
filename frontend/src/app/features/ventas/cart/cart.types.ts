export interface CartItem {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  cantidad: number;
  stock: number;
  imagen?: string;
}

export interface VentaRequest {
  items: { producto_id: number; cantidad: number; precio: number }[];
  tipo_pago: 'efectivo' | 'tarjeta' | 'yape' | 'plin';
  empresa_id: number;
}

export interface VentaResponse {
  id: number;
  total: number;
  subtotal: number;
  igv: number;
  tipo_pago: string;
  empresa_id: number;
  created_at: string;
  items: {
    producto_id: number;
    producto_nombre: string;
    cantidad: number;
    precio: number;
  }[];
}
