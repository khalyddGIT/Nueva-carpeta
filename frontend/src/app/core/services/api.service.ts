import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@env/environment';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  #http = inject(HttpClient);
  #baseUrl = environment.apiUrl;

  get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.#http.get<ApiResponse<T>>(`${this.#baseUrl}/${path}`, { params: httpParams })
      .pipe(map(r => r.data));
  }

  post<T>(path: string, body?: unknown): Observable<T> {
    return this.#http.post<ApiResponse<T>>(`${this.#baseUrl}/${path}`, body ?? {})
      .pipe(map(r => r.data));
  }

  put<T>(path: string, body?: unknown): Observable<T> {
    return this.#http.put<ApiResponse<T>>(`${this.#baseUrl}/${path}`, body ?? {})
      .pipe(map(r => r.data));
  }

  delete<T>(path: string): Observable<T> {
    return this.#http.delete<ApiResponse<T>>(`${this.#baseUrl}/${path}`)
      .pipe(map(r => r.data));
  }
}
