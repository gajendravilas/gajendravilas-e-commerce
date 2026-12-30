import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'gv-auth-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="gv-container gv-auth-wrap">
      <div class="gv-card gv-auth-card">
        <div class="gv-auth-tabs">
          <button [class.active]="mode() === 'login'" (click)="mode.set('login')">Sign In</button>
          <button [class.active]="mode() === 'register'" (click)="mode.set('register')">Create Account</button>
          <button [class.active]="mode() === 'forgot'" (click)="mode.set('forgot')">Reset Password</button>
        </div>

        @if (mode() === 'login') {
          <h2 class="gv-serif">Welcome Back</h2>
          <p class="gv-auth-sub">Sign in to track orders, manage addresses, and access your wishlist.</p>
          <form (ngSubmit)="login()">
            <div class="gv-field">
              <label>Email Address</label>
              <input type="email" [(ngModel)]="email" name="email" required />
            </div>
            <div class="gv-field">
              <label>Password</label>
              <input type="password" [(ngModel)]="password" name="password" required />
            </div>
            <button type="submit" class="gv-btn gv-btn--dark gv-btn--pill gv-btn--block" [disabled]="busy()">
              {{ busy() ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>
        }

        @if (mode() === 'register') {
          <h2 class="gv-serif">Join Gajendra Vilas</h2>
          <p class="gv-auth-sub">Create your account for faster checkout and festive pre-order alerts.</p>
          <form (ngSubmit)="register()">
            <div class="gv-field">
              <label>Full Name</label>
              <input type="text" [(ngModel)]="fullName" name="fullName" required />
            </div>
            <div class="gv-field">
              <label>Email Address</label>
              <input type="email" [(ngModel)]="email" name="regEmail" required />
            </div>
            <div class="gv-field">
              <label>Phone Number</label>
              <input type="tel" [(ngModel)]="phone" name="phone" placeholder="+91 98765 43210" />
            </div>
            <div class="gv-field">
              <label>Password (min 8 characters)</label>
              <input type="password" [(ngModel)]="password" name="regPassword" minlength="8" required />
            </div>
            <button type="submit" class="gv-btn gv-btn--primary gv-btn--pill gv-btn--block" [disabled]="busy()">
              {{ busy() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>
        }

        @if (mode() === 'forgot') {
          <h2 class="gv-serif">Forgot Password</h2>
          <p class="gv-auth-sub">Enter your registered email to receive an expiring password reset link.</p>
          <form (ngSubmit)="forgot()">
            <div class="gv-field">
              <label>Email Address</label>
              <input type="email" [(ngModel)]="email" name="forgotEmail" required />
            </div>
            <button type="submit" class="gv-btn gv-btn--dark gv-btn--pill gv-btn--block" [disabled]="busy()">
              Send Reset Instructions
            </button>
          </form>
        }

        <div class="gv-auth-foot">
          <a routerLink="/products">← Continue Shopping as Guest</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .gv-auth-wrap { padding: 48px 20px 72px; display: flex; justify-content: center; }
    .gv-auth-card { width: 100%; max-width: 440px; padding: 28px; }
    .gv-auth-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: var(--gv-surface-tint);
      padding: 4px;
      border-radius: var(--gv-radius-md);
      margin-bottom: 22px;
      button {
        border: none;
        background: transparent;
        padding: 9px 6px;
        border-radius: var(--gv-radius-sm);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        &.active { background: #fff; color: var(--gv-accent-primary); box-shadow: var(--gv-shadow-sm); }
      }
    }
    .gv-auth-sub { color: var(--gv-text-muted); font-size: 0.86rem; margin: 0 0 18px; }
    .gv-auth-foot { text-align: center; margin-top: 20px; font-size: 0.82rem; color: var(--gv-text-muted); }
  `]
})
export class AuthPagesComponent {
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly mode = signal<'login' | 'register' | 'forgot'>('login');
  readonly busy = signal(false);

  fullName = '';
  email = '';
  phone = '';
  password = '';

  login(): void {
    this.busy.set(true);
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.busy.set(false);
        this.cart.refreshCart().subscribe();
        this.toast.success('Welcome back!');
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        if (redirect) this.router.navigateByUrl(redirect);
        else if (this.auth.isAdmin()) this.router.navigate(['/admin']);
        else this.router.navigate(['/account']);
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(err?.error?.message || 'Invalid credentials');
      }
    });
  }

  register(): void {
    this.busy.set(true);
    this.auth.register({ fullName: this.fullName, email: this.email, password: this.password, phone: this.phone }).subscribe({
      next: () => {
        this.busy.set(false);
        this.cart.refreshCart().subscribe();
        this.toast.success('Account created! Welcome to Gajendra Vilas.');
        this.router.navigate(['/account']);
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(err?.error?.message || 'Registration failed');
      }
    });
  }

  forgot(): void {
    this.busy.set(true);
    this.auth.forgotPassword(this.email).subscribe({
      next: (r) => {
        this.busy.set(false);
        this.toast.success(r.message || 'Check your email for reset instructions.');
      },
      error: () => this.busy.set(false)
    });
  }
}
