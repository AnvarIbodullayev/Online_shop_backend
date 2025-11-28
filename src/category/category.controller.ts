import { Body, Controller, Get, NotFoundException, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service';
import { JwtGuard } from 'src/guards/jwt.guard';
import * as fs from "fs";
import * as path from "path";

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  // Yangi category yaratish yoki mavjudini olish
  @Post("create")
  @UseGuards(JwtGuard)
  async createCategory(@Body() body: { name: string }) {
    if (!body.name) {
      throw new NotFoundException('Category name is required');
    }
    const category = await this.categoryService.createOrGetCategory(body.name)
    return { message: 'Category fetched successfully', category }
  }

  // Barcha categorylarni olish
  @Get("get-all-category")
  @UseGuards(JwtGuard)
  async getAllCategories() {
    const category = await this.categoryService.getAllCategories()
    return { message: 'Category created or fetched successfully', category }
  }
  // Ma'lum category va uning products larini olish
  @Get("get-one/:categoryId")
  @UseGuards(JwtGuard)
  async getOneCategory(
    @Param("categoryId") categoryId: string,
    @Query() query: { color?: string | string[], brand?: string | string[], price_min?: number, price_max?: number, country?: string | string[] }
  ) {
    const category = await this.categoryService.getCategoryWithProducts(categoryId, query)
    return { message: 'Category fetched successfully', category }
  }

  // seeds import
  @Post("import")
  @UseGuards(JwtGuard)
  async importCategories() {
    const filePath = path.join(__dirname, "..", "seeds", "categories.json");
    const content = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const result = await this.categoryService.importCategories(content);

    return { message: "Categories imported", result };
  }
}
