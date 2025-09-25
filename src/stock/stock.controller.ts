import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { CreateStockEntryDto } from './dto/create-stock-entry.dto';
import { CreateStockExitDto } from './dto/create-stock-exit.dto';

@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Post('entry')
  addStockEntry(@Body() createStockEntryDto: CreateStockEntryDto) {
    return this.stockService.addStockEntry(createStockEntryDto);
  }

  @Post('exit')
  removeStock(@Body() createStockExitDto: CreateStockExitDto) {
    return this.stockService.removeStock(createStockExitDto);
  }

  @Get()
  findAllStocks() {
    return this.stockService.findAllStocks();
  }

  @Get(':productId')
  findStockByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.stockService.findStockByProduct(productId);
  }

  @Get('history/:productId')
  findMovementHistoryByProduct(
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.stockService.findMovementHistoryByProduct(productId);
  }
}
