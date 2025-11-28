import { Body, Controller, Get, Param, Post, Query, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { ProductService } from './product.service';
import { addProductDto } from './dto/addProduct.dto';
import { AnyFilesInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtGuard } from 'src/guards/jwt.guard';

interface SizeI {
  s: number,
  m: number,
  l: number,
  xl: number,
  xxl: number,
}

interface OptionI {
  color: string,
  sku: string,
  size: SizeI;
}

interface VariantI {
  images: string[];
  options: OptionI[];
}

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  // add product
  @Post("add")
  @UseInterceptors(AnyFilesInterceptor({
    storage: diskStorage({
      destination: "./uploads",
      filename: (req, file, callback) => {
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        callback(null, unique + ext);
      }
    })
  }))
  async addProduct(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: any
  ) {

    // 1. categoryni parse qilish
    if (typeof body.category === "string") {
      try {
        body.category = JSON.parse(body.category);
      } catch {
        body.category = [body.category];
      }
    }

    // 2. variantsni parse qilish
    let variants: VariantI[] = [];
    if (body.variants) {
      if (typeof body.variants === "string") {
        variants = JSON.parse(body.variants);
      } else {
        variants = body.variants;
      }

      // 3. har variantga rasm biriktirish
      variants = variants.map((v, idx) => {
        // Images for variant
        const variantFiles = files.filter(f => f.fieldname === `images-${idx}`);
        const images = variantFiles.map(f => f.filename);

        return {
          images,
          options: v.options?.map(opt => ({
            color: opt.color,
            sku: opt.sku,
            size: opt.size
            // size: Object.entries(opt.size).map(([size, stock]) => ({
            //   size,
            //   stock
            // })) ?? []

          })) ?? []
        };
      });
    }

    // 4. dtoga qo‘shib modelga yuborish
    const newBody = { ...body, variants };
    return this.productService.addProduct(newBody, files);
  }

  // get all products
  @Get("get-all-products")
  async getAllProducts() {
    return this.productService.getAllProducts()
  }

  // get a product
  @Get("get-one-product/:productId")
  getOneProduct(@Param("productId") productId: string) {
    return this.productService.getOneProduct(productId)
  }

  // search products
  @Get("search")
  async search(@Query("q") query: string) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.productService.searchProducts(query)
  }

  // autocomplete
  @Get("autocomplete")
  async autocomplete(@Query("q") query: string) {
    return this.productService.autocomplete(query)
  }
}
