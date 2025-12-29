import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:8080/auth';

    constructor(private http: HttpClient, private router: Router) { }

    register(user: RegisterRequest): Observable<string> {
        return this.http.post(`${this.apiUrl}/register`, user, { responseType: 'text' });
    }

    login(credentials: AuthRequest): Observable<string> {
        return this.http.post(`${this.apiUrl}/token`, credentials, { responseType: 'text' }).pipe(
            tap(token => {
                localStorage.setItem('jwt_token', token);
            })
        );
    }

    logout(): void {
        localStorage.removeItem('jwt_token');
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('jwt_token');
    }

    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) return false;

        // Check if token is expired
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expiry = payload.exp * 1000; // Convert to milliseconds
            if (Date.now() >= expiry) {
                // Token expired, remove it
                this.logout();
                return false;
            }
            return true;
        } catch (e) {
            // Invalid token format
            this.logout();
            return false;
        }
    }
}
