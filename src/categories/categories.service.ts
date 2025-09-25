import {
  ConflictException,
  Injectable,
  NotFoundException,
  Logger, // Importe o Logger
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    this.logger.log(
      `Criando nova categoria com dados: ${JSON.stringify(createCategoryDto)}`,
    );

    const existingCategory = await this.prisma.category.findUnique({
      where: { name: createCategoryDto.name },
    });
    if (existingCategory) {
      throw new ConflictException('Uma categoria com este nome já existe.');
    }
    return this.prisma.category.create({ data: createCategoryDto });
  }

  findAll() {
    return this.prisma.category.findMany();
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Categoria com o ID #${id} não encontrada.`);
    }
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    // A linha do log precisa do parêntese de fechamento e ponto-e-vírgula.
    this.logger.log(
      `Atualizando categoria ID #${id} com dados: ${JSON.stringify(updateCategoryDto)}`,
    );

    await this.findOne(id);

    if (updateCategoryDto.name) {
      const existingCategory = await this.prisma.category.findUnique({
        where: { name: updateCategoryDto.name },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException('Já existe outra categoria com este nome.');
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: number) {
    this.logger.log(`Removendo categoria ID #${id}`);

    await this.findOne(id);

    const productCount = await this.prisma.product.count({
      where: { categoryId: id },
    });

    if (productCount > 0) {
      throw new ConflictException(
        'Não é possível excluir uma categoria que possui produtos vinculados.',
      );
    }

    return this.prisma.category.delete({ where: { id } });
  }
}
