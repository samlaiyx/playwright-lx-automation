import { Product, ProductTestData } from '../types/product.types';
import * as fs from 'fs';
import * as path from 'path';

export class DataHelper {
  /**
   * 加载测试数据
   */
  static loadTestData(configPath?: string): ProductTestData {
    const defaultPath = path.join(__dirname, '../data/products.json');
    const filePath = configPath || defaultPath;

    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf-8');
        console.log('✓ 测试数据加载成功');
        return JSON.parse(data);
      }
    } catch (e) {
      console.log('⚠ 加载测试数据失败，使用默认数据');
    }

    return this.getDefaultTestData();
  }

  /**
   * 获取默认测试数据
   */
  static getDefaultTestData(): ProductTestData {
    return {
      validProducts: [
        {
          name: '测试商品A',
          code: 'TEST-A-001',
          category: '电子产品',
          price: 99.99,
          stock: 100,
          description: '这是一个测试商品',
          status: 'active',
        },
        {
          name: '测试商品B',
          code: 'TEST-B-002',
          category: '日用品',
          price: 29.99,
          stock: 50,
          description: '另一个测试商品',
          status: 'active',
        },
      ],
      invalidProducts: [
        {
          name: '',
          code: 'INVALID-001',
          description: '名称为空的无效商品',
        },
        {
          name: '无效商品',
          price: -10,
          description: '价格为负数的无效商品',
        },
      ],
      edgeCases: [
        {
          name: '边界测试商品',
          code: 'EDGE-001',
          price: 0,
          stock: 0,
          description: '价格和库存为0',
        },
        {
          name: '超长名称商品'.repeat(10),
          code: 'EDGE-002',
          description: '测试超长名称',
        },
      ],
    };
  }

  /**
   * 生成随机商品数据
   */
  static generateRandomProduct(prefix: string = 'AUTO'): Product {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);

    return {
      name: `${prefix}_商品_${timestamp}_${random}`,
      code: `${prefix}-${timestamp}-${random}`,
      category: '自动化测试',
      price: Math.floor(Math.random() * 1000) + 1,
      stock: Math.floor(Math.random() * 100) + 1,
      description: `自动生成的测试商品 - ${new Date().toISOString()}`,
      status: 'active',
    };
  }

  /**
   * 批量生成随机商品
   */
  static generateRandomProducts(count: number, prefix: string = 'AUTO'): Product[] {
    const products: Product[] = [];
    for (let i = 0; i < count; i++) {
      products.push(this.generateRandomProduct(`${prefix}_${i + 1}`));
    }
    return products;
  }

  /**
   * 生成唯一的商品名称
   */
  static generateUniqueProductName(baseName: string = '测试商品'): string {
    return `${baseName}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }
}
