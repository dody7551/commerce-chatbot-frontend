import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, catchError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DashboardData {
    chiffreAffairesTotal: number;
    nombreVentes: number;
    nombreProduits: number;
    panierMoyen: number;
    topProduits: TopProduit[];
}

export interface TopProduit {
    produitId: number;
    nom: string;
    categorie: string | null;
    quantiteVendue: number;
    chiffreAffaires: number;
    stockActuel: number;
}

interface VenteDTO {
    id: number;
    produitId: number;
    produitNom: string | null;
    quantite: number;
    prixUnitaire: number;
    prixTotal: number;
    dateVente: string;
}

interface ProduitDTO {
    id: number;
    nom: string;
    description: string;
    prix: number;
    stock: number;
    categorie: string;
}

@Injectable({
    providedIn: 'root'
})
export class AnalyseService {
    constructor(private http: HttpClient) { }

    getDashboard(): Observable<DashboardData> {
        return forkJoin({
            ventes: this.http.get<VenteDTO[]>(`${environment.apiUrl}/ventes`).pipe(catchError(() => of([]))),
            produits: this.http.get<ProduitDTO[]>(`${environment.apiUrl}/produits`).pipe(catchError(() => of([])))
        }).pipe(
            map(({ ventes, produits }) => {
                // Calculate CA
                const chiffreAffairesTotal = ventes.reduce((sum, v) => sum + (v.prixTotal || 0), 0);
                const nombreVentes = ventes.length;
                const nombreProduits = produits.length;
                const panierMoyen = nombreVentes > 0 ? chiffreAffairesTotal / nombreVentes : 0;

                // Calculate top products - aggregate by produitId
                const ventesProduit: { [key: number]: { quantite: number, ca: number, nom: string | null } } = {};
                ventes.forEach(v => {
                    if (!ventesProduit[v.produitId]) {
                        ventesProduit[v.produitId] = { quantite: 0, ca: 0, nom: v.produitNom };
                    }
                    ventesProduit[v.produitId].quantite += v.quantite || 0;
                    ventesProduit[v.produitId].ca += v.prixTotal || 0;
                    // Update nom if available
                    if (v.produitNom && !ventesProduit[v.produitId].nom) {
                        ventesProduit[v.produitId].nom = v.produitNom;
                    }
                });

                const topProduits: TopProduit[] = Object.entries(ventesProduit)
                    .sort((a, b) => b[1].quantite - a[1].quantite)
                    .slice(0, 5)
                    .map(([produitId, data]) => {
                        const produit = produits.find(p => p.id === Number(produitId));
                        // Priority: current product name > saved produitNom > fallback
                        const nom = produit?.nom || data.nom || `Produit #${produitId}`;
                        return {
                            produitId: Number(produitId),
                            nom: nom,
                            categorie: produit?.categorie || null,
                            quantiteVendue: data.quantite,
                            chiffreAffaires: data.ca,
                            stockActuel: produit?.stock || 0
                        };
                    });

                return {
                    chiffreAffairesTotal,
                    nombreVentes,
                    nombreProduits,
                    panierMoyen,
                    topProduits
                };
            })
        );
    }
}
