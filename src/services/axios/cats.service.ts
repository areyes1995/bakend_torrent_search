import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { Observable, catchError, map, throwError } from 'rxjs';
import { AxiosResponse, } from 'axios';

interface Cat { [key: string]: any }

@Injectable()
export class CatsService {
  private apiBase = '';
  public url = '';

  constructor(private readonly httpService: HttpService,) {
    this.apiBase = this.url ?? this.apiBase;
  }

  // Método GET
  findAll(url?: string): Observable<Cat[]> {
    return this.httpService.get<Cat[]>(this.apiBase+url).pipe(
      map((response: AxiosResponse<Cat[]>) => response.data),
      catchError((error) => {
        console.error('Error en findAll:', error);
        return throwError(() => new Error('Error al obtener los gatos'));
      }),
    );
  }

  // Método POST
  create(url: string, cat: Cat,): Observable<Cat> {
    return this.httpService.post<Cat>(this.apiBase+url, cat).pipe(
      map((response: AxiosResponse<Cat>) => response.data),
      catchError((error) => {
        console.error('Error en create:', error);
        return throwError(() => new Error('Error al crear el gato'));
      }),
    );
  }

  // Método PUT
  update(url: string, cat: Cat): Observable<Cat> {
    return this.httpService.put<Cat>(this.apiBase+url, cat).pipe(
      map((response: AxiosResponse<Cat>) => response.data),
      catchError((error) => {
        console.error('Error en update:', error);
        return throwError(() => new Error('Error al actualizar el gato'));
      }),
    );
  }

  // Método DELETE
  remove(url: string): Observable<any> {
    return this.httpService.delete<void>(this.apiBase+url).pipe(
      map(() => null),
      catchError((error) => {
        console.error('Error en remove:', error);
        return throwError(() => new Error('Error al eliminar el gato'));
      }),
    );
  }
}
