export interface Product {
  name: string;
  code?: string;
  category?: string;
  price?: number;
  stock?: number;
  description?: string;
  status?: 'active' | 'inactive';
  [key: string]: any;
}

export interface ProductTestData {
  validProducts: Product[];
  invalidProducts: Product[];
  edgeCases: Product[];
}

export interface SelectorConfig {
  [key: string]: string[];
}

export interface ProductSelectors {
  createButton: string[];
  nameInput: string[];
  codeInput: string[];
  categorySelect: string[];
  priceInput: string[];
  stockInput: string[];
  descriptionInput: string[];
  statusSelect: string[];
  submitButton: string[];
  cancelButton: string[];
  searchInput: string[];
  searchButton: string[];
  editButton: string[];
  deleteButton: string[];
  confirmButton: string[];
  successMessage: string[];
  errorMessage: string[];
  tableRow: string[];
}
