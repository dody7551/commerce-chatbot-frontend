export interface Vente {
    id?: number;
    produitId: number;
    produitNom?: string;
    quantite: number;
    prixUnitaire?: number;
    prixTotal?: number;
    dateVente?: string;
    client?: string;
}
