import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DocumentosComponent } from './documentos/documentos.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'documentos', component: DocumentosComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];
