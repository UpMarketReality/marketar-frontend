import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { PerfilCompradorDatosComponente } from '../perfil-comprador-datos-componente/perfil-comprador-datos-componente';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-header-componente',
  styleUrl: './header-componente.css',
  templateUrl: './header-componente.html',
})
export class HeaderComponente {

  private auth = inject(AuthService);
  private router = inject(Router);

  protected readonly PerfilCompradorDatosComponente = PerfilCompradorDatosComponente;

  mostrarMensaje = false;
  mensajeaplicacionMovil = false;


  validarAccesoVendedor(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/vendedor/inicio-sesion']);
      return;
    }

    if (this.auth.hasRole('COMPRADOR')) {
      this.mostrarMensaje = true;
      return;
    }

    if (this.auth.hasRole('VENDEDOR')) {
      this.router.navigate(['/perfil-vendedor']);
    }
  }

  cerrarModal(): void {
    this.mostrarMensaje = false;
    this.mensajeaplicacionMovil = false;
  }

  MensajeAplicacionMovil(): void {
    this.mensajeaplicacionMovil = true;
  }
}
