import { Routes } from '@angular/router';

// Import your components
import { HomepageComponent } from './homepage/homepage';
import { About } from './about/about';
import { ContactComponent } from './contact/contact';
import { Login } from './login/login';
import { P404 } from './p404/p404';

export const routes: Routes = [
  {
    path: '',
    component: HomepageComponent,
    pathMatch: 'full',
    title: 'Personal Budget - Home',
    data: { header: { title: 'Personal Budget', subtitle: 'Your budget dashboard' } }
  },
  {
    path: 'about',
    component: About,
    title: 'Personal Budget - About',
    data: { header: { title: 'About', subtitle: 'What this app does' } }
  },
  {
    path: 'contact',
    component: ContactComponent,
    title: 'Personal Budget - Contact',
    data: { header: { title: 'Contact', subtitle: 'Get in touch' } }
  },
  {
    path: 'login',
    component: Login,
    title: 'Personal Budget - Login',
    data: { header: { title: 'Welcome back', subtitle: 'Sign in to continue' } }
  },
  {
    path: '**',
    component: P404,
    title: 'Personal Budget - Page Not Found',
    data: { header: { title: 'Not Found', subtitle: 'We couldn’t find that page' } }
  }
];

