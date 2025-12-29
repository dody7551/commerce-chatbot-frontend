import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Produit {
  id: number;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  categorie: string;
  dateCreation: string;
}

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <header class="page-header">
        <h1>Gestion des Produits</h1>
        <button class="btn-cancel" *ngIf="isFormVisible" (click)="resetForm()">Annuler</button>
        <button class="btn-primary" *ngIf="!isFormVisible" (click)="isFormVisible = true">+ Nouveau Produit</button>
      </header>

      <div class="search-container">
        <input type="text" 
               class="search-input" 
               [(ngModel)]="searchTerm" 
               placeholder="Rechercher un produit...">
      </div>

      <div class="product-form card" *ngIf="isFormVisible">
        <h3>{{ isEditing ? 'Modifier le Produit' : 'Ajouter un Produit' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Nom</label>
            <input type="text" [(ngModel)]="currentProduct.nom" name="nom" required placeholder="Ex: iPhone 15">
          </div>
          
          <div class="form-group">
            <label>Catégorie</label>
            <input type="text" [(ngModel)]="currentProduct.categorie" name="categorie" list="categories" placeholder="Ex: Smartphones">
            <datalist id="categories">
              <option *ngFor="let cat of uniqueCategories" [value]="cat">
            </datalist>
          </div>

          <div class="form-group">
            <label>Description</label>
            <input type="text" [(ngModel)]="currentProduct.description" name="description" placeholder="Courte description">
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Prix (DH)</label>
              <input type="number" [(ngModel)]="currentProduct.prix" name="prix" min="0" step="0.01" required>
            </div>
            <div class="form-group">
              <label>Stock</label>
              <input type="number" [(ngModel)]="currentProduct.stock" name="stock" min="0" required>
            </div>
          </div>
          
          <div class="form-actions">
             <button type="submit" class="btn-submit">{{ isEditing ? 'Mettre à jour' : 'Enregistrer' }}</button>
          </div>
        </form>
      </div>

      <!-- Grouped Products Display -->
      <div class="products-container" *ngIf="!searchTerm">
        <div *ngFor="let group of groupedProducts | keyvalue" class="category-group">
          <h2 class="category-title">{{ group.key || 'Non classé' }}</h2>
          <div class="products-list">
            <div class="product-item" *ngFor="let p of group.value">
              <div class="product-info">
                <h4 class="product-name">{{ p.nom }}</h4>
                <p class="product-description">{{ p.description }}</p>
                <div class="product-meta">
                   <span class="product-stock" [class.low-stock]="p.stock < 10">Stock: {{ p.stock }}</span>
                </div>
              </div>
              <div class="product-actions">
                <span class="product-price">{{ p.prix }} DH</span>
                <button class="btn-edit" (click)="editProduct(p)">Modifier</button>
                <button class="btn-delete" (click)="deleteProduct(p.id)">Supprimer</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Flat List for Search Results -->
      <div class="products-list" *ngIf="searchTerm">
         <div class="product-item" *ngFor="let p of filteredProduits">
              <div class="product-info">
                <h4 class="product-name">{{ p.nom }} <span class="category-tag">{{ p.categorie }}</span></h4>
                <p class="product-description">{{ p.description }}</p>
                <span class="product-stock">Stock: {{ p.stock }}</span>
              </div>
              <div class="product-actions">
                <span class="product-price">{{ p.prix }} DH</span>
                <button class="btn-edit" (click)="editProduct(p)">Modifier</button>
                <button class="btn-delete" (click)="deleteProduct(p.id)">Supprimer</button>
              </div>
         </div>
      </div>

      <div class="empty-state" *ngIf="produits.length === 0">
        <p>Aucun produit en stock.</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 32px; }
    
    .page-header { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      margin-bottom: 24px; 
    }
    
    .page-header h1 { 
      font-size: 28px; 
      font-weight: 600; 
      color: var(--text-primary, #fff); 
    }
    
    .category-group {
      margin-bottom: 32px;
    }

    .category-title {
      font-size: 18px;
      color: var(--accent-primary, #7c3aed);
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-color, #3a3a5c);
    }
    
    .btn-primary { 
      background: var(--accent-primary, #7c3aed); 
      color: white; 
      border: none; 
      padding: 12px 24px; 
      border-radius: 10px; 
      cursor: pointer; 
      font-weight: 600;
      transition: all 0.2s;
    }
    
    .btn-primary:hover { background: #6d28d9; }
    
    .btn-cancel { 
      background: transparent; 
      color: var(--text-muted, #6b6b80); 
      border: 1px solid var(--border-color, #3a3a5c); 
      padding: 12px 24px; 
      border-radius: 10px; 
      cursor: pointer; 
      font-weight: 600;
    }

    .btn-cancel:hover {
        background: var(--bg-secondary, #1e1e3f);
        color: var(--text-primary, #fff);
    }
    
    .search-container { margin-bottom: 24px; }
    
    .search-input {
      width: 100%;
      padding: 14px 20px;
      background: var(--bg-card, #252547);
      border: 1px solid var(--border-color, #3a3a5c);
      border-radius: 12px;
      color: var(--text-primary, #fff);
      font-size: 14px;
    }
    .search-input:focus { border-color: var(--accent-primary, #7c3aed); outline: none; }
    
    .card { 
      background: var(--bg-card, #252547); 
      padding: 24px; 
      border-radius: 16px; 
      border: 1px solid var(--border-color, #3a3a5c); 
      margin-bottom: 24px;
    }
    
    .card h3 { color: var(--text-primary, #fff); margin-bottom: 20px; }
    
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-secondary, #a0a0b0); font-size: 14px; }
    .form-group input { 
      width: 100%; padding: 12px 16px; 
      background: var(--bg-secondary, #1e1e3f);
      border: 1px solid var(--border-color, #3a3a5c); 
      border-radius: 10px; color: var(--text-primary, #fff); font-size: 14px;
    }
    .form-group input:focus { border-color: var(--accent-primary, #7c3aed); outline: none; }
    
    .form-actions { margin-top: 16px; }
    .btn-submit { 
      background: var(--accent-green, #10b981); 
      color: white; border: none; padding: 12px 24px; 
      border-radius: 10px; cursor: pointer; font-weight: 600; width: 100%;
    }
    .btn-submit:hover { background: #059669; }
    
    .products-list { display: flex; flex-direction: column; gap: 12px; }
    
    .product-item { 
      background: var(--bg-card, #252547); 
      padding: 20px 24px; 
      border-radius: 12px; 
      border: 1px solid var(--border-color, #3a3a5c);
      display: flex; justify-content: space-between; align-items: center;
      transition: transform 0.2s;
    }
    
    .product-item:hover { transform: translateY(-2px); border-color: var(--accent-primary, #7c3aed); }
    
    .product-info { display: flex; flex-direction: column; gap: 4px; }
    .product-name { color: var(--text-primary, #fff); font-size: 16px; font-weight: 600; }
    .product-description { color: var(--text-secondary, #a0a0b0); font-size: 13px; }
    .product-stock { font-size: 12px; color: var(--text-muted, #6b6b80); }
    .product-stock.low-stock { color: var(--accent-red, #ef4444); }
    
    .product-actions { display: flex; align-items: center; gap: 16px; }
    .product-price { font-size: 18px; font-weight: 700; color: var(--accent-green, #10b981); min-width: 100px; text-align: right; }
    
    .btn-edit {
      background: var(--bg-secondary, #1e1e3f);
      color: var(--text-primary, #fff);
      border: 1px solid var(--border-color, #3a3a5c);
      padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px;
    }
    .btn-edit:hover { border-color: var(--accent-primary, #7c3aed); }

    .btn-delete { 
      background: rgba(239, 68, 68, 0.1); color: var(--accent-red, #ef4444); border: none; 
      border-radius: 8px; padding: 8px 16px; font-size: 13px; cursor: pointer; 
    }
    .btn-delete:hover { background: rgba(239, 68, 68, 0.2); }
    
    .category-tag {
        font-size: 11px; background: var(--accent-primary); color: white; padding: 2px 6px; border-radius: 4px; margin-left: 8px; vertical-align: middle;
    }
  `]
})
export class Produits implements OnInit {
  produits: Produit[] = [];
  isFormVisible = false;
  isEditing = false;
  searchTerm = '';

  currentProduct: Partial<Produit> = {
    nom: '', description: '', prix: 0, stock: 0, categorie: ''
  };

  constructor(private http: HttpClient) { }

  ngOnInit() { this.loadProduits(); }

  loadProduits() {
    this.http.get<Produit[]>(`${environment.apiUrl}/produits`).subscribe({
      next: (data) => {
        this.produits = data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des produits:', error);
        alert('Erreur lors du chargement des produits. Veuillez réessayer.');
      }
    });
  }

  get filteredProduits(): Produit[] {
    if (!this.searchTerm.trim()) return this.produits;
    const term = this.searchTerm.toLowerCase();
    return this.produits.filter(p =>
      p.nom.toLowerCase().includes(term) ||
      p.description?.toLowerCase().includes(term) ||
      p.categorie?.toLowerCase().includes(term)
    );
  }

  get groupedProducts(): Map<string, Produit[]> {
    const groups = new Map<string, Produit[]>();
    this.produits.forEach(p => {
      const cat = p.categorie || 'Autres';
      if (!groups.has(cat)) {
        groups.set(cat, []);
      }
      groups.get(cat)!.push(p);
    });
    return groups;
  }

  get uniqueCategories(): string[] {
    const cats = new Set(this.produits.map(p => p.categorie).filter(c => !!c));
    return Array.from(cats).sort();
  }

  editProduct(p: Produit) {
    this.currentProduct = { ...p };
    this.isEditing = true;
    this.isFormVisible = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onSubmit() {
    if (this.isEditing && this.currentProduct.id) {
      // Update (PUT)
      this.http.put(`${environment.apiUrl}/produits/${this.currentProduct.id}`, this.currentProduct)
        .subscribe({
          next: () => {
            this.loadProduits();
            this.resetForm();
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour du produit:', error);
            alert('Erreur lors de la mise à jour du produit. Veuillez réessayer.');
          }
        });
    } else {
      // Create (POST)
      this.http.post(`${environment.apiUrl}/produits`, this.currentProduct)
        .subscribe({
          next: () => {
            this.loadProduits();
            this.resetForm();
          },
          error: (error) => {
            console.error('Erreur lors de la création du produit:', error);
            alert('Erreur lors de la création du produit. Veuillez réessayer.');
          }
        });
    }
  }

  deleteProduct(id: number) {
    if (confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      this.http.delete(`${environment.apiUrl}/produits/${id}`).subscribe({
        next: () => this.loadProduits(),
        error: (error) => {
          console.error('Erreur lors de la suppression du produit:', error);
          alert('Erreur lors de la suppression du produit. Veuillez réessayer.');
        }
      });
    }
  }

  resetForm() {
    this.isFormVisible = false;
    this.isEditing = false;
    this.currentProduct = { nom: '', description: '', prix: 0, stock: 0, categorie: '' };
  }
}
