import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DocumentService } from '../services/document.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-documentos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './documentos.component.html',
  styleUrls: ['./documentos.component.css']
})
export class DocumentosComponent implements OnInit {
  ticket: string = '571cc3a3-5b1f-4855-af26-0de6e7c5475f';
  activeTab: 'xml' | 'cdr' | 'pdf' = 'pdf';
  
  pdfUrl: SafeResourceUrl | null = null;
  xmlContent: string = '';
  cdrContent: string = '';
  
  loading: boolean = false;
  error: string = '';

  constructor(
    private documentService: DocumentService,
    private authService: AuthService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.loadPDF();
  }

  setActiveTab(tab: 'xml' | 'cdr' | 'pdf'): void {
    this.activeTab = tab;
    this.error = '';

    switch(tab) {
      case 'xml':
        if (!this.xmlContent) this.loadXML();
        break;
      case 'cdr':
        if (!this.cdrContent) this.loadCDR();
        break;
      case 'pdf':
        if (!this.pdfUrl) this.loadPDF();
        break;
    }
  }

  loadPDF(): void {
    this.loading = true;
    this.documentService.getPDF(this.ticket).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.loading = false;
      },
      error: () => {
        this.error = 'Error al cargar el PDF';
        this.loading = false;
      }
    });
  }

  loadXML(): void {
    this.loading = true;
    this.documentService.getXML(this.ticket).subscribe({
      next: (blob) => {
        blob.text().then(text => {
          this.xmlContent = this.formatXML(text);
          this.loading = false;
        });
      },
      error: () => {
        this.error = 'Error al cargar el XML';
        this.loading = false;
      }
    });
  }

  loadCDR(): void {
    this.loading = true;
    this.documentService.getCDR(this.ticket).subscribe({
      next: (blob) => {
        blob.text().then(text => {
          this.cdrContent = this.formatXML(text);
          this.loading = false;
        });
      },
      error: () => {
        this.error = 'Error al cargar el CDR';
        this.loading = false;
      }
    });
  }

  formatXML(xml: string): string {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xml, 'text/xml');
      const serializer = new XMLSerializer();
      let formatted = serializer.serializeToString(xmlDoc);
      formatted = formatted.replace(/></g, '>\n<');
      return formatted;
    } catch (e) {
      return xml;
    }
  }

  downloadDocument(): void {
    switch(this.activeTab) {
      case 'pdf':
        this.documentService.getPDF(this.ticket).subscribe(b => 
          this.downloadBlob(b, `factura-${this.ticket}.pdf`)
        );
        break;
      case 'xml':
        this.documentService.getXML(this.ticket).subscribe(b => 
          this.downloadBlob(b, `factura-${this.ticket}.xml`)
        );
        break;
      case 'cdr':
        this.documentService.getCDR(this.ticket).subscribe(b => 
          this.downloadBlob(b, `cdr-${this.ticket}.xml`)
        );
        break;
    }
  }

  downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
