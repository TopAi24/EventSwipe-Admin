import React from 'react';
import { useState, useMemo } from 'react';
import { useCategories } from '../hooks/useCategories';
import { CategoriesTable } from '../components/Categories/CategoriesTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Filter, Download, Plus, Tag } from 'lucide-react';

interface CategoriesPageProps {
  searchQuery: string;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ searchQuery }) => {
  const { categories, loading, error, deleteCategory } = useCategories();

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return categories;
    
    return categories.filter(category =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.color?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [categories, searchQuery]);

  const handleDeleteCategory = async (categoryId: string) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      await deleteCategory(categoryId);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading categories: {error}</p>
      </div>
    );
  }

  const categoriesWithIcons = filteredCategories.filter(cat => cat.icon).length;
  const categoriesWithColors = filteredCategories.filter(cat => cat.color).length;
  const recentCategories = filteredCategories.filter(cat => 
    new Date(cat.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Categories Management</h1>
          <p className="text-gray-600">Organize and manage event categories</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      <StatsCards
        totalEvents={filteredCategories.length}
        totalUsers={categoriesWithIcons}
        totalReviews={categoriesWithColors}
        totalPayments={recentCategories}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold text-gray-800">All Categories</h2>
            <div className="flex items-center space-x-2">
              <Tag className="h-5 w-5 text-purple-500" />
              <span className="text-sm font-medium text-gray-700">
                {filteredCategories.length} categories available
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredCategories.length} categories
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {categories.length} total)
              </span>
            )}
          </div>
        </div>
        <CategoriesTable categories={filteredCategories} onDeleteCategory={handleDeleteCategory} />
      </div>
    </div>
  );
};