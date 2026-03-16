import { APIRequestContext } from '@playwright/test';
import { Product } from '../types/product.types';

export class ProductAPIHelper {
  private createdProducts: string[] = [];

  constructor(private request: APIRequestContext, private baseURL: string) {}

  /**
   * 通过 API 创建商品
   */
  async createProductViaAPI(product: Product): Promise<any> {
    try {
      const response = await this.request.post(`${this.baseURL}/api/products`, {
        data: product,
      });

      if (response.ok()) {
        const data = await response.json();
        this.createdProducts.push(product.name);
        console.log(`✓ API 创建商品成功: ${product.name}`);
        return data;
      } else {
        console.log(`✗ API 创建商品失败: ${response.status()}`);
        return null;
      }
    } catch (e) {
      console.log(`✗ API 创建商品异常: ${e}`);
      return null;
    }
  }

  /**
   * 批量创建商品
   */
  async batchCreateProducts(products: Product[]): Promise<any[]> {
    const results = [];
    for (const product of products) {
      const result = await this.createProductViaAPI(product);
      if (result) {
        results.push(result);
      }
    }
    console.log(`✓ 批量创建完成: ${results.length}/${products.length}`);
    return results;
  }

  /**
   * 通过 API 删除商品
   */
  async deleteProductViaAPI(productName: string): Promise<boolean> {
    try {
      // 先查询商品 ID
      const product = await this.getProductByName(productName);
      if (!product) {
        console.log(`⚠ 商品不存在: ${productName}`);
        return false;
      }

      const response = await this.request.delete(`${this.baseURL}/api/products/${product.id}`);

      if (response.ok()) {
        console.log(`✓ API 删除商品成功: ${productName}`);
        this.createdProducts = this.createdProducts.filter(name => name !== productName);
        return true;
      } else {
        console.log(`✗ API 删除商品失败: ${response.status()}`);
        return false;
      }
    } catch (e) {
      console.log(`✗ API 删除商品异常: ${e}`);
      return false;
    }
  }

  /**
   * 批量删除商品
   */
  async batchDeleteProducts(productNames: string[]): Promise<number> {
    let successCount = 0;
    for (const name of productNames) {
      const success = await this.deleteProductViaAPI(name);
      if (success) {
        successCount++;
      }
    }
    console.log(`✓ 批量删除完成: ${successCount}/${productNames.length}`);
    return successCount;
  }

  /**
   * 根据名称查询商品
   */
  async getProductByName(productName: string): Promise<any> {
    try {
      const response = await this.request.get(`${this.baseURL}/api/products`, {
        params: { name: productName },
      });

      if (response.ok()) {
        const data = await response.json();
        if (data && data.length > 0) {
          return data[0];
        }
      }
    } catch (e) {
      console.log(`✗ API 查询商品异常: ${e}`);
    }
    return null;
  }

  /**
   * 验证商品是否存在
   */
  async verifyProductExists(productName: string): Promise<boolean> {
    const product = await this.getProductByName(productName);
    return product !== null;
  }

  /**
   * 清理所有创建的测试数据
   */
  async cleanupAll(): Promise<void> {
    if (this.createdProducts.length === 0) {
      console.log('✓ 无需清理测试数据');
      return;
    }

    console.log(`开始清理 ${this.createdProducts.length} 个测试商品...`);
    await this.batchDeleteProducts([...this.createdProducts]);
    this.createdProducts = [];
    console.log('✓ 测试数据清理完成');
  }

  /**
   * 获取已创建的商品列表
   */
  getCreatedProducts(): string[] {
    return [...this.createdProducts];
  }
}
