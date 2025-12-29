import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface ChatMessage {
    text: string;
    isUser: boolean;
}

@Component({
    selector: 'app-chatbot',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="chatbot-page">
      <div class="chatbot-header">
        <h1 class="page-title">Assistant Virtuel</h1>
        <span class="status-badge online">En ligne</span>
      </div>
      
      <div class="chat-container">
        <div class="chat-messages">
          <div *ngFor="let msg of messages" 
               [class]="msg.isUser ? 'message user-message' : 'message bot-message'">
            <div class="message-bubble">{{ msg.text }}</div>
          </div>
        </div>
        
        <div class="chat-input-container">
          <input type="text" 
                 class="chat-input" 
                 [(ngModel)]="userMessage" 
                 (keyup.enter)="sendMessage()" 
                 placeholder="Posez votre question...">
          <button class="send-btn" (click)="sendMessage()">Envoyer</button>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .chatbot-page {
      padding: 32px;
      min-height: 100vh;
    }
    
    .chatbot-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    
    .page-title {
      font-size: 28px;
      font-weight: 600;
      color: var(--text-primary, #fff);
    }
    
    .status-badge {
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
    }
    
    .status-badge.online {
      background: rgba(16, 185, 129, 0.15);
      color: var(--accent-green, #10b981);
    }
    
    .chat-container {
      background: var(--bg-card, #252547);
      border-radius: 16px;
      border: 1px solid var(--border-color, #3a3a5c);
      display: flex;
      flex-direction: column;
      height: calc(100vh - 180px);
    }
    
    .chat-messages {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    .message {
      display: flex;
      max-width: 80%;
    }
    
    .bot-message {
      align-self: flex-start;
    }
    
    .user-message {
      align-self: flex-end;
    }
    
    .message-bubble {
      padding: 16px 20px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.6;
    }
    
    .bot-message .message-bubble {
      background: var(--bg-secondary, #1e1e3f);
      color: var(--text-primary, #fff);
      border-bottom-left-radius: 4px;
    }
    
    .user-message .message-bubble {
      background: var(--accent-primary, #7c3aed);
      color: white;
      border-bottom-right-radius: 4px;
    }
    
    .chat-input-container {
      display: flex;
      gap: 12px;
      padding: 20px 24px;
      border-top: 1px solid var(--border-color, #3a3a5c);
    }
    
    .chat-input {
      flex: 1;
      background: var(--bg-secondary, #1e1e3f);
      border: 1px solid var(--border-color, #3a3a5c);
      border-radius: 12px;
      padding: 14px 20px;
      color: var(--text-primary, #fff);
      font-size: 14px;
    }
    
    .chat-input::placeholder {
      color: var(--text-muted, #6b6b80);
    }
    
    .chat-input:focus {
      border-color: var(--accent-primary, #7c3aed);
      outline: none;
    }
    
    .send-btn {
      background: var(--accent-primary, #7c3aed);
      color: white;
      padding: 14px 28px;
      border-radius: 12px;
      font-weight: 600;
      font-size: 14px;
      border: none;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    .send-btn:hover {
      background: #6d28d9;
    }
  `]
})
export class Chatbot {
    messages: ChatMessage[] = [
        { 
            text: 'Bonjour ! 👋 Je suis là pour vous aider à analyser votre commerce. Vous pouvez me demander : 💰 Mon chiffre d\'affaires 🏆 Les produits les plus vendus 📦 L\'état de mon stock 📊 Un résumé de mon activité. Que souhaitez-vous savoir ?', 
            isUser: false 
        }
    ];
    userMessage = '';

    constructor(private http: HttpClient) { }

    sendMessage() {
        if (!this.userMessage.trim()) return;

        const msg = this.userMessage;
        this.messages.push({ text: msg, isUser: true });
        this.userMessage = '';

        this.http.post<{ response: string }>(`${environment.apiUrl}/chatbot/message`, { message: msg }).subscribe({
            next: (res) => {
                this.messages.push({ text: res.response, isUser: false });
            },
            error: () => {
                this.messages.push({ text: 'Désolé, une erreur est survenue.', isUser: false });
            }
        });
    }
}
