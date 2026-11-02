/**
 * Blog Types & Interfaces for SHAZ
 * Aligned with server schema in shaz-server/src/app/modules/blogs
 */

export interface BlogType {
  _id: string;
  id?: string;
  title: string;
  meta_title?: string;
  meta_description?: string;
  customURL: string;
  category: string;
  read_time: string;
  keywords: string[];
  thumbnail_url: string;
  blog_data: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface BlogListItem {
  _id: string;
  id?: string;
  title: string;
  meta_title?: string;
  meta_description?: string;
  customURL: string;
  category: string;
  read_time?: string;
  keywords?: string[];
  thumbnail_url?: string;
  blog_data?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateBlogInput {
  title: string;
  meta_title?: string;
  meta_description?: string;
  customURL: string;
  category: string;
  read_time: string;
  keywords: string[];
  thumbnail_url: string;
  blog_data: string;
  isActive?: boolean;
}

export type UpdateBlogInput = Partial<CreateBlogInput>;

export interface BlogResponse<T = BlogType> {
  statusCode?: number;
  success: boolean;
  message?: string;
  data: T;
}