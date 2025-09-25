import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateStockEntryDto } from './dto/create-stock-entry.dto';
import { CreateStockExitDto } from './dto/create-stock-exit.dto';

@Injectable()
export class StockService {
  private readonly logger = new Logger(StockService.name);

  constructor(private readonly prisma: PrismaService) {}

  async addStockEntry(createStockEntryDto: CreateStockEntryDto) {
    const { productId, quantity } = createStockEntryDto;

    this.logger.log(
      `Registrando ENTRADA de ${quantity} unidade(s) para o produto ID #${productId}`,
    );

    if (quantity <= 0) {
      throw new BadRequestException(
        'A quantidade deve ser um número positivo.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const stock = await tx.stock.findUnique({
        where: { productId },
      });
      if (!stock) {
        throw new NotFoundException(
          `Produto com ID #${productId} não encontrado no estoque.`,
        );
      }

      await tx.stockMovement.create({
        data: {
          productId,
          quantity,
          type: 'ENTRADA',
        },
      });

      const updatedStock = await tx.stock.update({
        where: { productId },
        data: {
          quantity: {
            increment: quantity,
          },
        },
      });

      return updatedStock;
    });
  }

  async removeStock(createStockExitDto: CreateStockExitDto) {
    const { productId, quantity } = createStockExitDto;

    this.logger.log(
      `Registrando SAÍDA de ${quantity} unidade(s) do produto ID #${productId}`,
    );

    if (quantity <= 0) {
      throw new BadRequestException(
        'A quantidade deve ser um número positivo.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const stock = await tx.stock.findUnique({
        where: { productId },
      });
      if (!stock) {
        throw new NotFoundException(
          `Produto com ID #${productId} não encontrado no estoque.`,
        );
      }

      if (stock.quantity < quantity) {
        throw new BadRequestException('Estoque insuficiente para esta saída.');
      }

      await tx.stockMovement.create({
        data: {
          productId,
          quantity,
          type: 'SAIDA',
        },
      });

      const updatedStock = await tx.stock.update({
        where: { productId },
        data: {
          quantity: {
            decrement: quantity,
          },
        },
      });

      return updatedStock;
    });
  }

  findAllStocks() {
    return this.prisma.stock.findMany({
      include: {
        product: {
          select: {
            name: true,
            sku: true,
          },
        },
      },
    });
  }

  findStockByProduct(productId: number) {
    return this.prisma.stock.findUniqueOrThrow({
      where: { productId },
      include: {
        product: true,
      },
    });
  }

  async findMovementHistoryByProduct(productId: number) {
    await this.prisma.product.findUniqueOrThrow({ where: { id: productId } });

    return this.prisma.stockMovement.findMany({
      where: { productId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
