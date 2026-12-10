//  client/src/app/services/category-api.ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CategoryApi {
  private readonly http = inject(HttpClient);

  getAll() {
    return this.http.get<string[]>('/api/categories');
  }
}