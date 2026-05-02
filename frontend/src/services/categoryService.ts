import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export interface Category {
  _id: string;
  itemName: string;
  createdAt: string;
}

export interface CategoryWithCount extends Category {
  productCount?: number;
}

// Get all categories
export const getCategories = async (): Promise<Category[]> => {
  const response = await axios.get(`${API_URL}/item-master`);
  return response.data.categories || [];
};

// Get all categories with product counts
export const getCategoriesWithProductCounts = async (): Promise<CategoryWithCount[]> => {
  const response = await axios.get(`${API_URL}/item-master`);
  const categories: Category[] = response.data.categories || [];

  // Fetch all products to count per category
  const productsResponse = await axios.get(`${API_URL}/products`);
  const products = productsResponse.data.products || [];

  // Count products per category
  const categoriesWithCounts: CategoryWithCount[] = categories.map(category => {
    const productCount = products.filter(
      (product: any) => product.itemMasterId?._id === category._id
    ).length;

    return {
      ...category,
      productCount
    };
  });

  return categoriesWithCounts;
};

// Get category by ID
export const getCategoryById = async (categoryId: string): Promise<Category> => {
  const response = await axios.get(`${API_URL}/item-master/${categoryId}`);
  return response.data.category;
};

// Get category by name
export const getCategoryByName = async (categoryName: string): Promise<Category | null> => {
  const categories = await getCategories();
  return categories.find(
    cat => cat.itemName.toLowerCase() === categoryName.toLowerCase()
  ) || null;
};
