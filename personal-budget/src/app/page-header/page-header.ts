import { Component, signal, inject } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter, map } from 'rxjs/operators';

@Component({
  selector: 'pb-page-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss'
})
export class PageHeaderComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Use a writable signal instead of computed
  headerData = signal({ title: 'Personal Budget', subtitle: 'A personal-budget management app', hideHeader: false });

  constructor() {
    // update header from deepest activated route’s data on navigation
    this.router.events
      .pipe(
        filter(e => e instanceof NavigationEnd),
        map(() => {
          let r: ActivatedRoute | null = this.route;
          while (r?.firstChild) r = r.firstChild;
          return r;
        }),
        map((deep) => deep?.snapshot.data?.['header'] ?? {})
      )
      .subscribe((d: any) => {
        const title = d.title ?? 'Personal Budget';
        const subtitle = d.subtitle ?? 'A personal-budget management app';
        const hideHeader = !!d.hideHeader;
        this.headerData.set({ title, subtitle, hideHeader });
      });
  }
}
