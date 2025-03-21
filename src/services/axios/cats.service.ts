import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { Observable, from, catchError, throwError } from 'rxjs';

interface Cat { [key: string]: any }

@Injectable()
export class CatsService {
  private apiBase = '';
  public url = '';

  constructor() {
    this.apiBase = this.url ?? this.apiBase;
  }

  // Método GET
  findAll(url?: string): Observable<Cat[]> {
    return from(
      axios.get<Cat[]>(this.apiBase + url).then((response) => response.data)
    ).pipe(
      catchError((error) => {
        console.error('Error en findAll:', error);
        return throwError(() => new Error('Error al obtener los gatos'));
      })
    );
  }

  // Método POST
  create(url: string, cat: Cat): Observable<Cat> {
    return from(
      axios.post<Cat>(this.apiBase + url, cat).then((response) => response.data)
    ).pipe(
      catchError((error) => {
        console.error('Error en create:', error);
        return throwError(() => new Error('Error al crear el gato'));
      })
    );
  }

  // Método PUT
  update(url: string, cat: Cat): Observable<Cat> {
    return from(
      axios.put<Cat>(this.apiBase + url, cat).then((response) => response.data)
    ).pipe(
      catchError((error) => {
        console.error('Error en update:', error);
        return throwError(() => new Error('Error al actualizar el gato'));
      })
    );
  }

  // Método DELETE
  remove(url: string): Observable<any> {
    return from(
      axios.delete(this.apiBase + url).then(() => null)
    ).pipe(
      catchError((error) => {
        console.error('Error en remove:', error);
        return throwError(() => new Error('Error al eliminar el gato'));
      })
    );
  }
}
