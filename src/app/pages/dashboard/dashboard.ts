import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface MetricCard {
  title: string;
  value: string;
  trend: string;
  trendType: 'positive' | 'warning' | 'neutral';
}

interface ActivityItem {
  timestamp: string;
  description: string;
  actor: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent  implements OnInit {
  readonly metricCards: MetricCard[] = [
    { title: 'Protected APIs', value: '42', trend: '+3 this week', trendType: 'positive' },
    { title: 'Failed Login Attempts', value: '12', trend: 'Within normal range', trendType: 'neutral' },
    { title: 'Policy Violations', value: '2', trend: 'Needs review', trendType: 'warning' }
  ];
  readonly recentActivity: ActivityItem[] = [
    { timestamp: '09:30 IST', description: 'Access policy updated for Payments API', actor: 'Security Admin' },
    { timestamp: '08:15 IST', description: 'Refresh token revoked for user ops_221', actor: 'IAM Service' },
    { timestamp: 'Yesterday', description: 'Quarterly compliance report generated', actor: 'Audit Engine' }
  ];
  message = '';
  loading = false;
  username: string | null = '';
  role: string | null = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const userData = localStorage.getItem('currentUser') ?? localStorage.getItem('user');

    if (userData) {
      const user = JSON.parse(userData);
      this.username = user.name;
      this.role = user.role;
    }
  }

  callPolicyApi() {
    this.loading = true;
    this.message = '';

    this.http.get('http://localhost:5286/api/policy', {
      responseType: 'text',
      headers: {
        'X-Compress': 'true'
      }
    })
    .subscribe({
      next: (res) => {
        this.message = `Policy API response: ${res}`;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.message = `Policy API request failed (${err.status ?? 'unknown'}).`;
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}
