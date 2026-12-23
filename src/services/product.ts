import { isUnit } from '@/domain/catalog';
import type { ProductValues } from '@/domain/product';
import type { Product } from '@/domain/stock';
import type { Database } from '@/lib/database.types';
import { AppError, toAppError } from '@/lib/errors';
import { getSupabase } from '@/lib/supabase';
import { deleteImage, uploadImage } from './image';

type ProductRow = Database['public']['Tables']['products']['Row'];

/** `undefined` keeps the current image, `null` removes it. */
export type ImageChange = File | null | undefined;

const toProduct = (row: ProductRow): Product => ({
  id: row.id,
  name: row.name,
  category: row.category,
  quantity: row.quantity,
  unit: isUnit(row.unit) ? row.unit : 'unit',
  locationId: row.location_id,
  minimumQuantity: row.minimum_quantity,
  imagePath: row.image_url,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toRow = (values: ProductValues, imagePath: string | null) => ({
  name: values.name,
  category: values.category,
  quantity: values.quantity,
  unit: values.unit,
  location_id: values.locationId,
  minimum_quantity: values.minimumQuantity,
  image_url: imagePath,
});

export async function listProducts(householdId: string): Promise<Product[]> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*')
    .eq('household_id', householdId)
    .order('name');
  if (error) throw toAppError(error);
  return data.map(toProduct);
}

export async function createProduct(
  householdId: string,
  values: ProductValues,
  image: ImageChange,
): Promise<void> {
  const imagePath = image ? await uploadImage(householdId, image) : null;
  const { error } = await getSupabase()
    .from('products')
    .insert({ household_id: householdId, ...toRow(values, imagePath) });
  if (error) {
    if (imagePath) await deleteImage(imagePath);
    throw toAppError(error);
  }
}

/** Fails with `conflict` if the product changed since `original` was loaded (INV-1). */
export async function updateProduct(
  householdId: string,
  original: Product,
  values: ProductValues,
  image: ImageChange,
): Promise<void> {
  const newPath = image ? await uploadImage(householdId, image) : null;
  const imagePath = image === undefined ? original.imagePath : newPath;
  const { data, error } = await getSupabase()
    .from('products')
    .update(toRow(values, imagePath))
    .eq('id', original.id)
    .eq('updated_at', original.updatedAt)
    .select('id');
  if (error || data.length === 0) {
    if (newPath) await deleteImage(newPath);
    throw error ? toAppError(error) : new AppError('conflict');
  }
  if (original.imagePath && original.imagePath !== imagePath) await deleteImage(original.imagePath);
}

/** Resolves to the new quantity. */
export async function adjustQuantity(productId: string, delta: number): Promise<number> {
  const { data, error } = await getSupabase().rpc('adjust_product_quantity', {
    product_id: productId,
    delta,
  });
  if (error) throw toAppError(error);
  return data;
}

export async function deleteProduct({ id, imagePath }: Product): Promise<void> {
  const { error } = await getSupabase().from('products').delete().eq('id', id);
  if (error) throw toAppError(error);
  if (imagePath) await deleteImage(imagePath);
}
