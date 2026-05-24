import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api.service';
import type { Producto } from './productos.types';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  #api = inject(ApiService);

  listar(params?: { search?: string; categoria_id?: number; sin_imagen?: boolean; empresa_id?: number }): Observable<Producto[]> {
    return this.#api.get<Producto[]>('productos', params as Record<string, string | number | boolean>);
  }

  obtener(id: number): Observable<Producto> {
    return this.#api.get<Producto>(`productos/${id}`);
  }

  crear(data: Partial<Producto>): Observable<Producto> {
    return this.#api.post<Producto>('productos', data);
  }

  actualizar(id: number, data: Partial<Producto>): Observable<Producto> {
    return this.#api.put<Producto>(`productos/${id}`, data);
  }

  eliminar(id: number): Observable<void> {
    return this.#api.delete<void>(`productos/${id}`);
  }
}
