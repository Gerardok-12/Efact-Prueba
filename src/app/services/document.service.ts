import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private apiUrl = '/api/v1';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getCDR(ticket: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/cdr/${ticket}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }

  getXML(ticket: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/xml/${ticket}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }

  getPDF(ticket: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/pdf/${ticket}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }
}
