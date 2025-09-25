import {
  ConflictException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    this.logger.log(
      `Criando novo produto com dados: ${JSON.stringify(createProductDto)}`,
    );

    const { categoryId, sku } = createProductDto;
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException(
        `Categoria com o ID #${categoryId} não encontrada.`,
      );
    }
    const skuExists = await this.prisma.product.findUnique({
      where: { sku },
    });
    if (skuExists) {
      throw new ConflictException(`Um produto com o SKU '${sku}' já existe.`);
    }
    const product = await this.prisma.$transaction(async (tx) => {
      const newProduct = await tx.product.create({
        data: {
          sku: createProductDto.sku,
          name: createProductDto.name,
          description: createProductDto.description,
          categoryId: createProductDto.categoryId,
        },
      });
      await tx.stock.create({
        data: {
          productId: newProduct.id,
          quantity: 0,
        },
      });
      return newProduct;
    });
    return product;
  }

  findAll() {
    return this.prisma.product.findMany({
      include: {
        category: true,
      },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });
    if (!product) {
      throw new NotFoundException(`Produto com o ID #${id} não encontrado.`);
    }
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    this.logger.log(
      `Atualizando produto ID #${id} com dados: ${JSON.stringify(updateProductDto)}`,
    );

    await this.findOne(id);
    if (updateProductDto.sku) {
      const skuExists = await this.prisma.product.findUnique({
        where: { sku: updateProductDto.sku },
      });
      if (skuExists && skuExists.id !== id) {
        throw new ConflictException(
          `O SKU '${updateProductDto.sku}' já está em uso.`,
        );
      }
    }
    if (updateProductDto.categoryId) {
      const categoryExists = await this.prisma.category.findUnique({
        where: { id: updateProductDto.categoryId },
      });
      if (!categoryExists) {
        throw new NotFoundException(
          `A categoria com ID #${updateProductDto.categoryId} não foi encontrada.`,
        );
      }
    }
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: {
        category: true,
      },
    });
  }

  async remove(id: number) {
    this.logger.log(`Removendo produto ID #${id}`);

    await this.findOne(id);
    const movementCount = await this.prisma.stockMovement.count({
      where: { productId: id },
    });
    if (movementCount > 0) {
      throw new ConflictException(
        'Não é possível excluir um produto que possui histórico de movimentações.',
      );
    }
    return this.prisma.product.delete({
      where: { id },
    });
  }
}
