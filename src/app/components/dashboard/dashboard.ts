import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyseService, DashboardData, TopProduit } from '../../services/analyse';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './dashboard.html',
    styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {
    stats: DashboardData | null = null;
    topProduits: TopProduit[] = [];
    isLoading = true;

    constructor(private analyseService: AnalyseService) { }

    ngOnInit() {
        this.loadDashboard();
    }

    loadDashboard() {
        this.isLoading = true;
        this.analyseService.getDashboard().subscribe({
            next: (data) => {
                this.stats = data;
                this.topProduits = data.topProduits || [];
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading dashboard', err);
                this.isLoading = false;
            }
        });
    }
}
