import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Vente } from '../../models/vente';

interface Produit {
    id: number;
    nom: string;
    prix: number;
    stock: number;
}

@Component({
    selector: 'app-ventes',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './ventes.html',
    styleUrls: ['./ventes.css']
})
export class Ventes implements OnInit {
    ventes: Vente[] = [];
    produits: Produit[] = [];
    isFormVisible = false;
    newVente: Partial<Vente> = { produitId: 0, quantite: 1 };

    constructor(private http: HttpClient) { }

    ngOnInit() {
        this.loadVentes();
        this.loadProduits();
    }

    loadVentes() {
        this.http.get<Vente[]>(`${environment.apiUrl}/ventes`).subscribe({
            next: (data) => this.ventes = data,
            error: (err) => console.error('Error loading ventes', err)
        });
    }

    loadProduits() {
        this.http.get<Produit[]>(`${environment.apiUrl}/produits`).subscribe({
            next: (data) => this.produits = data,
            error: (err) => console.error('Error loading produits', err)
        });
    }

    onSubmit() {
        if (!this.newVente.produitId || this.newVente.produitId === 0) return;

        this.http.post(`${environment.apiUrl}/ventes`, this.newVente).subscribe({
            next: () => {
                this.loadVentes();
                this.loadProduits();
                this.isFormVisible = false;
                this.newVente = { produitId: 0, quantite: 1 };
                alert('Vente enregistrée avec succès !');
            },
            error: (err) => {
                console.error('Error creating vente', err);
                let errorMessage = 'Impossible de créer la vente';
                
                if (err.error) {
                    if (typeof err.error === 'string') {
                        errorMessage = err.error;
                    } else if (err.error.message) {
                        errorMessage = err.error.message;
                    } else if (err.error.error) {
                         errorMessage = err.error.error;
                    } else {
                        errorMessage = JSON.stringify(err.error);
                    }
                } else if (err.message) {
                    errorMessage = err.message;
                }
                
                alert('Erreur: ' + errorMessage);
            }
        });
    }
}
