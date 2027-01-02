import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'gv-auth-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="gv-container gv-auth-wrap">
      <div class="gv-card gv-auth-card">
        <div class="gv-auth-tabs">
          <button [class.active]="mode() === 'mobile'" (click)="mode.set('mobile')">
            {{ i18n.lang() === 'ta' ? 'மொபைல் எண் OTP' : 'Mobile OTP Login' }}
          </button>
          <button [class.active]="mode() === 'email'" (click)="mode.set('email')">
            {{ i18n.lang() === 'ta' ? 'இமெயில் / அட்மின்' : 'Email / Admin' }}
          </button>
          <button [class.active]="mode() === 'forgot'" (click)="mode.set('forgot')">
            {{ i18n.lang() === 'ta' ? 'கடவுச்சொல் மீட்பு' : 'Reset Password' }}
          </button>
        </div>

        <!-- PRIMARY: CUSTOMER MOBILE NUMBER + OTP LOGIN -->
        @if (mode() === 'mobile') {
          <span class="gv-eyebrow">GAJENDRA VILAS • FAST SIGN IN</span>
          <h2 class="gv-serif">{{ i18n.lang() === 'ta' ? 'மொபைல் எண்ணில் உள்நுழையுங்கள்' : 'Sign In with Mobile Number' }}</h2>
          <p class="gv-auth-sub">
            {{ i18n.lang() === 'ta' ? 'கடவுச்சொல் தேவையில்லை. உங்கள் 10 இலக்க மொபைல் எண்ணை உள்ளிட்டு OTP மூலம் உடனே உள்நுழையலாம்.' : 'No password needed. Enter your 10-digit Indian mobile number to sign in or create your account instantly.' }}
          </p>

          @if (!otpSent()) {
            <form (ngSubmit)="sendOtp()">
              <div class="gv-field">
                <label>{{ i18n.lang() === 'ta' ? 'மொபைல் எண்' : 'Mobile Number' }}</label>
                <div class="gv-phone-wrap">
                  <span class="gv-phone-prefix">+91</span>
                  <input
                    type="tel"
                    [(ngModel)]="phone"
                    name="mobilePhone"
                    maxlength="10"
                    pattern="[6-9][0-9]{9}"
                    placeholder="98765 43210"
                    required
                  />
                </div>
              </div>
              <button type="submit" class="gv-btn gv-btn--primary gv-btn--pill gv-btn--block" [disabled]="busy()">
                {{ busy() ? 'Sending OTP...' : (i18n.lang() === 'ta' ? 'OTP அனுப்புக →' : 'Send 6-Digit OTP →') }}
              </button>
            </form>
          } @else {
            <form (ngSubmit)="verifyOtp()">
              <div class="gv-otp-sent">
                <span>OTP sent to <strong>{{ normalizedPhone() }}</strong></span>
                <button type="button" (click)="changeNumber()">Change</button>
              </div>

              @if (demoOtp()) {
                <div class="gv-demo-otp">
                  Test Mode OTP: <strong>{{ demoOtp() }}</strong>
                </div>
              }

              @if (!existingCustomer()) {
                <div class="gv-field">
                  <label>{{ i18n.lang() === 'ta' ? 'உங்கள் பெயர்' : 'Your Name (New Customer)' }}</label>
                  <input type="text" [(ngModel)]="fullName" name="otpName" placeholder="e.g. Karthik Sundaram" required />
                </div>
              }

              <div class="gv-field">
                <label>{{ i18n.lang() === 'ta' ? '6 இலக்க OTP எண்' : 'Enter 6-Digit OTP' }}</label>
                <input
                  type="text"
                  inputmode="numeric"
                  [(ngModel)]="otp"
                  name="otpCode"
                  maxlength="6"
                  placeholder="• • • • • •"
                  class="gv-otp-input"
                  required
                />
              </div>

              <button type="submit" class="gv-btn gv-btn--dark gv-btn--pill gv-btn--block" [disabled]="busy()">
                {{ busy() ? 'Verifying...' : (i18n.lang() === 'ta' ? 'OTP சரிபார்த்து உள்நுழை →' : 'Verify & Continue →') }}
              </button>

              <button type="button" class="gv-resend-btn" (click)="sendOtp()" [disabled]="busy()">
                Resend OTP
              </button>
            </form>
          }
        }

        <!-- SECONDARY: EMAIL & ADMIN LOGIN -->
        @if (mode() === 'email') {
          <h2 class="gv-serif">Email &amp; Admin Sign In</h2>
          <p class="gv-auth-sub">Sign in with your email and password (recommended for store administrators).</p>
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

        <!-- FORGOT PASSWORD -->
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
    .gv-auth-wrap { padding: 48px 20px 84px; display: flex; justify-content: center; }
    .gv-auth-card { width: 100%; max-width: 450px; padding: 28px; }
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
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        &.active { background: #fff; color: var(--gv-accent-primary); box-shadow: var(--gv-shadow-sm); }
      }
    }
    .gv-auth-sub { color: var(--gv-text-muted); font-size: 0.86rem; margin: 4px 0 18px; }
    .gv-phone-wrap {
      display: flex;
      align-items: stretch;
      border: 1px solid var(--gv-border-strong);
      border-radius: var(--gv-radius-sm);
      overflow: hidden;
      background: #fff;
      input { border: none; flex: 1; padding: 11px 14px; font-size: 1rem; letter-spacing: 0.04em; &:focus { box-shadow: none; } }
    }
    .gv-phone-prefix {
      display: inline-flex;
      align-items: center;
      padding: 0 14px;
      background: var(--gv-bg-cream);
      border-right: 1px solid var(--gv-border-hairline);
      font-weight: 700;
      color: var(--gv-surface-dark);
      font-size: 0.92rem;
    }
    .gv-otp-sent {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.84rem;
      background: var(--gv-bg-cream);
      padding: 10px 14px;
      border-radius: var(--gv-radius-sm);
      margin-bottom: 14px;
      button { border: none; background: transparent; color: var(--gv-accent-primary); font-weight: 700; cursor: pointer; }
    }
    .gv-demo-otp {
      background: var(--gv-success-bg);
      color: var(--gv-success);
      border: 1px dashed var(--gv-success);
      padding: 9px 14px;
      border-radius: var(--gv-radius-sm);
      font-size: 0.86rem;
      margin-bottom: 14px;
      text-align: center;
      strong { letter-spacing: 0.14em; font-size: 1rem; }
    }
    .gv-otp-input {
      text-align: center;
      letter-spacing: 0.35em;
      font-size: 1.25rem !important;
      font-weight: 700;
    }
    .gv-resend-btn {
      display: block;
      margin: 12px auto 0;
      border: none;
      background: transparent;
      color: var(--gv-accent-primary);
      font-weight: 600;
      font-size: 0.82rem;
      cursor: pointer;
    }
    .gv-auth-foot { text-align: center; margin-top: 20px; font-size: 0.82rem; color: var(--gv-text-muted); }
  `]
})
export class AuthPagesComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);

  readonly mode = signal<'mobile' | 'email' | 'forgot'>('mobile');
  readonly busy = signal(false);
  readonly otpSent = signal(false);
  readonly normalizedPhone = signal('');
  readonly existingCustomer = signal(false);
  readonly demoOtp = signal<string | null>(null);

  phone = '';
  otp = '';
  fullName = '';
  email = '';
  password = '';

  ngOnInit(): void {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    if (redirect?.startsWith('/admin')) {
      this.mode.set('email');
    }
  }

  sendOtp(): void {
    const clean = this.phone.replace(/[^0-9]/g, '');
    if (clean.length < 10) {
      this.toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    this.busy.set(true);
    this.auth.requestOtp(clean).subscribe({
      next: (r) => {
        this.busy.set(false);
        this.otpSent.set(true);
        this.normalizedPhone.set(r.data.phone);
        this.existingCustomer.set(r.data.existingCustomer);
        this.demoOtp.set(r.data.demoOtp || null);
        this.toast.success(`OTP sent to ${r.data.phone}`);
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(err?.error?.message || 'Unable to send OTP');
      }
    });
  }

  verifyOtp(): void {
    if (this.otp.trim().length !== 6) {
      this.toast.error('Please enter the 6-digit OTP');
      return;
    }
    this.busy.set(true);
    this.auth.verifyOtp({
      phone: this.normalizedPhone() || this.phone,
      otp: this.otp.trim(),
      fullName: this.fullName.trim() || undefined
    }).subscribe({
      next: () => {
        this.busy.set(false);
        this.cart.refreshCart().subscribe();
        this.toast.success('Welcome to Gajendra Vilas!');
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        this.router.navigateByUrl(redirect || '/account');
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(err?.error?.message || 'Invalid OTP');
      }
    });
  }

  changeNumber(): void {
    this.otpSent.set(false);
    this.otp = '';
    this.demoOtp.set(null);
  }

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
