import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuComponent } from './menu/menu';
import { Footer } from './footer/footer';
import { HttpClientModule } from '@angular/common/http';
import { PageHeaderComponent } from './page-header/page-header';
import { BreadcrumbsComponent } from './breadcrumbs/breadcrumbs';

@Component({
  selector: 'pb-root',
  standalone: true,
  imports: [RouterOutlet, MenuComponent, Footer, HttpClientModule, PageHeaderComponent, BreadcrumbsComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('personal-budget');
}
