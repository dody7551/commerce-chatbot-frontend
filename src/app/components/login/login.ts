import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, AuthRequest, RegisterRequest } from '../../services/auth';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './login.html',
    styleUrls: ['./login.css']
})
export class Login {
    isLoginMode = true;
    isLoading = false;
    errorMessage = '';
    successMessage = '';

    loginData: AuthRequest = {
        username: '',
        password: ''
    };

    registerData: RegisterRequest = {
        name: '',
        email: '',
        password: ''
    };

    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    toggleMode() {
        this.isLoginMode = !this.isLoginMode;
        this.errorMessage = '';
        this.successMessage = '';
    }

    onLogin() {
        this.isLoading = true;
        this.errorMessage = '';

        this.authService.login(this.loginData).subscribe({
            next: (token) => {
                this.isLoading = false;
                this.router.navigate(['/dashboard']);
            },
            error: (err) => {
                this.isLoading = false;
                console.error('Login error details:', err);
                if (err.status === 0) {
                    this.errorMessage = 'Erreur de connexion : Le serveur est inaccessible. Vérifiez que le backend est lancé.';
                } else if (err.status === 403 || err.status === 401) {
                    this.errorMessage = 'Identifiants ou mot de passe incorrects.';
                } else {
                    this.errorMessage = `Erreur technique (${err.status})`;
                }
            }
        });
    }

    onRegister() {
        this.isLoading = true;
        this.errorMessage = '';

        this.authService.register(this.registerData).subscribe({
            next: (response) => {
                this.isLoading = false;
                this.successMessage = 'Inscription réussie! Vous pouvez maintenant vous connecter.';
                this.isLoginMode = true;
                this.loginData.username = this.registerData.name;
            },
            error: (err) => {
                this.isLoading = false;
                this.errorMessage = 'Erreur lors de l\'inscription';
            }
        });
    }
}
