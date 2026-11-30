import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { Footer } from '../footer/footer';

// Íconos propios de esta página (SVG locales, igual que en core/icons/app-icons.ts)
const line = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const LANDING_ICONS: Record<string, string> = {
  'lp-help': line(
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
  ),
  'lp-users': line(
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  ),
  'lp-mail': line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  'lp-phone': line(
    '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  ),
  'lp-pin': line(
    '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  ),
  'lp-check': line('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  'lp-bulb': line(
    '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z"/>',
  ),
  'lp-shield': line(
    '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2 2 4-4"/>',
  ),
  'lp-heart': line(
    '<path d="M12 20s-7-4.4-9-8.8C1.6 8 3.5 4.5 7 4.5c2 0 3.4 1 5 2.6 1.6-1.6 3-2.6 5-2.6 3.5 0 5.4 3.5 4 6.7-2 4.4-9 8.8-9 8.8Z"/>',
  ),
  'lp-award': line('<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 7 5-3 5 3-1.5-7"/>'),
  'lp-leaf': line('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>'),
  'lp-team': line(
    '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="10" r="2.2"/><circle cx="19" cy="10" r="2.2"/><path d="M7 20a5 5 0 0 1 10 0M1.5 19a3.5 3.5 0 0 1 5-3.2M22.5 19a3.5 3.5 0 0 0-5-3.2"/>',
  ),
  'lp-ar': line(
    '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><path d="m12 7 5 2.5v5L12 17l-5-2.5v-5Z"/>',
  ),
  'lp-copy': line(
    '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  ),
  'lp-expand': line('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  'lp-rotate': line('<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>'),
  'lp-mobile': line('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  'lp-clock': line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  'lp-store': line('<path d="M4 9h16l-1-5H5ZM5 9v11h14V9M9 20v-6h6v6"/>'),
};

// Página de información de MarketAR: Ayuda, Sobre nosotros y Contáctanos.
// Va dentro del layout general, así que usa el mismo encabezado de toda la app.
@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, MatIconModule, Footer],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  @ViewChild('arPreview') arPreview?: ElementRef<HTMLElement>;
  @ViewChild('arLink') arLink?: ElementRef<HTMLInputElement>;

  // La app no usa zone.js: se usan signals para que la vista se actualice sola
  readonly arStatus = signal('');
  readonly appStatus = signal('');

  readonly arShareLink = 'marketar.pe/ar/view/m9021';

  constructor() {
    const registry = inject(MatIconRegistry);
    const sanitizer = inject(DomSanitizer);
    for (const [name, svg] of Object.entries(LANDING_ICONS)) {
      registry.addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml(svg));
    }
  }

  // Nombres antiguos de las secciones, por si algún enlace todavía los usa
  private readonly aliases: Record<string, string> = {
    'como-funciona': 'ayuda',
    nosotros: 'sobre-nosotros',
    contactanos: 'contacto',
  };

  ngAfterViewInit(): void {
    // 1) Al entrar a la página desde el encabezado (#ayuda, #sobre-nosotros, #contacto)
    this.scrollToFragment(this.router.parseUrl(this.router.url).fragment);

    // 2) Al hacer clic otra vez en Ayuda / Sobre nosotros / Contáctanos estando ya en esta página
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((e) => {
        const url = this.router.parseUrl(e.urlAfterRedirects);
        if (e.urlAfterRedirects.startsWith('/landing-page')) this.scrollToFragment(url.fragment);
      });
  }

  private scrollToFragment(fragment: string | null): void {
    // Se espera a que Angular pinte la vista antes de hacer scroll
    setTimeout(() => {
      if (fragment) this.scrollTo(fragment);
      else window.scrollTo({ top: 0 });
    }, 50);
  }

  scrollTo(id: string, event?: Event): void {
    event?.preventDefault();
    const sectionId = this.aliases[id] ?? id;
    const target = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(
      `#${sectionId}`,
    );
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Guía de Realidad Aumentada ----------

  async copyArLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.arShareLink);
      this.arStatus.set('Enlace copiado.');
    } catch {
      const input = this.arLink?.nativeElement;
      input?.focus();
      input?.select();
      this.arStatus.set('Selecciona y copia el enlace con Ctrl+C.');
    }
  }

  async toggleFullscreen(): Promise<void> {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await this.arPreview?.nativeElement.requestFullscreen();
    } catch {
      this.arStatus.set('La pantalla completa no está disponible en este navegador.');
    }
  }

  rotatePreview(): void {
    this.arStatus.set('Vista 3D interactiva: próximamente.');
  }

  // ---------- App móvil ----------

  showStore(store: string): void {
    this.appStatus.set(`La app estará disponible próximamente en ${store}.`);
  }
}
