export class CreateProductDto {
  sku: string;
  name: string;
  description?: string; // O '?' torna o campo opcional
  categoryId: number;
}
