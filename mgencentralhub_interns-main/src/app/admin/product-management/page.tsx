"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import {
  Search,
  Package,
  CheckCircle,
  XCircle,
  Loader2,
  Filter,
  Eye,
  Trash2,
  Pencil,
  Plus,
  Star,
  Image as ImageIcon,
  Info,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import PaginationControls from "@/components/admin/PaginationControls";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import api from "@/src/lib/api";
import { useManageProductsStatus } from "@/src/hooks/useModuleStatus";
import ModuleDisabledMessage from "@/components/ModuleDisabledMessage";

/* ================= TYPES & CONFIG ================= */

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string; 
  price: number;
  tags: string[];
  features: string[];
  image: string;
  featured: boolean;
  in_stock: boolean;
  stock: number;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  is_active: boolean;
}

type PopupType = 'add' | 'edit' | 'delete' | 'error' | 'success';

/* ================= HELPERS ================= */

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const parseArrayField = (value: string): string[] => {
  return value.split(",").map(item => item.trim()).filter(item => item.length > 0);
};

// --- ACTION ICON BUTTON ---
const ActionIconButton = ({ 
  icon: Icon, 
  onClick, 
  variant 
}: { 
  icon: any, 
  onClick: (e: React.MouseEvent) => void, 
  variant: 'blue' | 'yellow' | 'red' 
}) => {
  const styles = {
    blue: "bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50",
    yellow: "bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50",
    red: "bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50",
  };

  return (
    <button
      onPointerDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick(e);
      }}
      className={`h-9 w-9 flex items-center justify-center rounded-lg transition-all duration-200 shadow-sm hover:scale-105 active:scale-95 ${styles[variant]}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};

/* ================= PAGE COMPONENT ================= */

export default function ProductManagementPage() {
  const router = useRouter();
  useBreadcrumb("Product Management");
  
  // Check if module is active
  const { isActive: isModuleActive, loading: moduleLoading } = useManageProductsStatus();

  // --- Data States ---
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // --- Loading States ---
  const [isLoading, setIsLoading] = useState(true); // Big Loader
  const [isRefreshing, setIsRefreshing] = useState(false); // Button Loader
  
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // --- Modal States (Product) ---
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // --- Modal States (Category CRUD) ---
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [isManageCategoryOpen, setIsManageCategoryOpen] = useState(false);
  const [isEditListCategoryOpen, setIsEditListCategoryOpen] = useState(false);

  // --- Category Edit States ---
  const [isEditCategoryValueOpen, setIsEditCategoryValueOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [editCategoryName, setEditCategoryName] = useState("");

  const [isCategoryDeleteConfirmOpen, setIsCategoryDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const [isCreatingLookup, setIsCreatingLookup] = useState(false);

  // Loading state for product actions
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Filter States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // --- Popup States ---
  const [popupTitle, setPopupTitle] = useState("");
  const [popupMessage, setPopupMessage] = useState("");
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState<PopupType>('add');

  // --- Form State ---
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    tags: "",
    features: "",
    image: "",
    featured: false,
    in_stock: true,
    stock: "0",
    is_active: true,
  });

  const showPopup = (title: string, message: string, type: PopupType) => {
    setPopupTitle(title);
    setPopupMessage(message);
    setPopupType(type);
    setIsPopupOpen(true);
  };

  // --- TIMER SET TO 1.5s ---
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPopupOpen) {
      timer = setTimeout(() => {
        setIsPopupOpen(false);
      }, 1500); // 1.5 Seconds
    }
    return () => clearTimeout(timer);
  }, [isPopupOpen]);

  // --- Fetch Logic (Updated for Loading State) ---

  const fetchProducts = async (showLoading: boolean = true) => {
    if (showLoading) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const res = await api.get("/marketplace/products/");
      const data = res.data;
      const productList: Product[] = Array.isArray(data) ? data : (data.products || data.results || []);
      setProducts(productList);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      // Stop both loaders
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/marketplace/categories/");
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // --- Refresh Handler (Triggers Big Loader) ---
  const handleRefresh = async () => {
    await Promise.all([
        fetchProducts(true), // Passing true shows the big loading screen
        fetchCategories()
    ]);
  };

  // --- Category CRUD Logic ---
  
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    setIsCreatingLookup(true);
    try {
      await api.post("/marketplace/categories/create/", { name: newCategoryName });
      await fetchCategories();
      setIsAddCategoryModalOpen(false);
      setNewCategoryName("");
      showPopup("Success", "Category added successfully", "success");
    } catch (error) {
      console.error("Failed to add category", error);
      showPopup("Error", "Failed to add category", "error");
    } finally {
      setIsCreatingLookup(false);
    }
  };

  const initiateEditCategory = (cat: Category) => {
    setCategoryToEdit(cat);
    setEditCategoryName(cat.name);
    setIsEditListCategoryOpen(false);
    setIsEditCategoryValueOpen(true);
  };

  const handleUpdateCategory = async () => {
    if (!categoryToEdit || !editCategoryName.trim()) return;
    setIsCreatingLookup(true);
    try {
      await api.put(`/marketplace/categories/${categoryToEdit.id}/`, { 
        name: editCategoryName,
        is_active: categoryToEdit.is_active
      });
      await fetchCategories();
      fetchProducts(false); 
      
      setIsEditCategoryValueOpen(false);
      setCategoryToEdit(null);
      setEditCategoryName("");
      showPopup("Success", "Category updated successfully", "success");
    } catch (error) {
      console.error("Failed to update category", error);
      showPopup("Error", "Failed to update category", "error");
    } finally {
      setIsCreatingLookup(false);
    }
  };

  const initiateDeleteCategory = (cat: Category) => {
    setCategoryToDelete(cat);
    setIsCategoryDeleteConfirmOpen(true);
  };

  const handleConfirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    setIsCreatingLookup(true);
    try {
      await api.delete(`/marketplace/categories/${categoryToDelete.id}/delete/`);
      await fetchCategories();
      
      setIsCategoryDeleteConfirmOpen(false);
      setCategoryToDelete(null);
      showPopup("Deleted", "Category deleted successfully", "success");
    } catch (error) {
      console.error("Failed to delete category", error);
      showPopup("Error", "Failed to delete category. It might be in use.", "error");
    } finally {
      setIsCreatingLookup(false);
    }
  };

  // --- Product Form Handlers ---
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      price: "",
      tags: "",
      features: "",
      image: "",
      featured: false,
      in_stock: true,
      stock: "0",
      is_active: true,
    });
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const populateEditForm = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price.toString(),
      tags: product.tags.join(", "),
      features: product.features.join(", "),
      image: product.image,
      featured: product.featured,
      in_stock: product.in_stock,
      stock: product.stock.toString(),
      is_active: product.is_active,
    });
  };

  // --- Product Actions ---

  const handleCreateProduct = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        tags: parseArrayField(formData.tags),
        features: parseArrayField(formData.features),
        stock: parseInt(formData.stock),
      };

      await api.post("/marketplace/products/", payload);

      await fetchProducts(false);
      showPopup("Created Successfully", "New product has been added to inventory.", "add");
      setIsAddOpen(false);
      resetForm();
    } catch (error) {
      showPopup("Error", "Failed to create product.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProduct = async () => {
    if (!selectedProduct) return;
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        tags: parseArrayField(formData.tags),
        features: parseArrayField(formData.features),
        stock: parseInt(formData.stock),
      };

      await api.put(`/marketplace/products/${selectedProduct.id}/`, payload);

      await fetchProducts(false);
      showPopup("Updated Successfully", "Product details have been updated.", "edit");
      setIsEditOpen(false);
    } catch (error) {
      showPopup("Error", "Failed to update product.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    setIsSubmitting(true);
    try {
      await api.delete(`/marketplace/products/${selectedProduct.id}/`);

      await fetchProducts(false);
      showPopup("Deleted Successfully", `${selectedProduct.name} has been deleted.`, "delete");
      setIsDeleteOpen(false);
    } catch (error) {
      showPopup("Error", "Failed to delete product.", "error");
    } finally {
      setIsSubmitting(false);
      setSelectedProduct(null);
    }
  };

  /* ================= ANALYTICS ================= */

  const analytics = useMemo(() => {
    const safeProducts = products || [];
    const total = safeProducts.length;
    const active = safeProducts.filter((p) => p.is_active).length;
    const outOfStock = safeProducts.filter((p) => !p.in_stock).length;
    return { total, active, outOfStock };
  }, [products]);

  /* ================= FILTERING ================= */

  const filteredProducts = (products || []).filter((p) => {
    const q = searchQuery.toLowerCase();
    
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);

    const matchesStatus = 
        statusFilter === "all" || 
        (statusFilter === "active" && p.is_active) || 
        (statusFilter === "inactive" && !p.is_active);

    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const isAnyFilterActive =
    searchQuery ||
    statusFilter !== "all" ||
    categoryFilter !== "all";


  // Show loading while checking module status
  if (moduleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar role="admin" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        </main>
      </div>
    );
  }

  // Show disabled message if module is not active
  if (!isModuleActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar role="admin" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
          <AdminBreadcrumb className="mb-4" />
          <ModuleDisabledMessage
            moduleName="Manage Products"
            message="This admin module depends on the Client Marketplace feature. Please enable the Client Marketplace module first."
          />
        </main>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role="admin" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
        <AdminBreadcrumb className="mb-4 text-xs sm:text-sm" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="space-y-1 w-full sm:w-auto text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Product Management
                </h1>
                <div className="hidden sm:flex relative group items-center">
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-help transition-colors" />
                  <div className="absolute left-full ml-2 w-max px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                    Manage your marketplace inventory and listings
                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
             <Button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              variant="outline"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-lg border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors"
              title="Refresh"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>

            <Button 
                onClick={() => {
                    resetForm();
                    setIsAddOpen(true);
                }} 
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap h-10 min-w-[140px]"
            >
                <Plus className="h-4 w-4" />
                Add Product
            </Button>
          </div>
        </div>

        {/* Loading State Logic */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-blue-200"></div>
              <div className="h-16 w-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin absolute top-0 left-0"></div>
            </div>
            <p className="text-gray-600 dark:text-gray-400 animate-pulse">
              Loading inventory...
            </p>
          </div>
        ) : (
          <>
            {/* Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <StatCard
                title="Total Products"
                value={analytics.total}
                icon={<Package className="h-8 w-8 text-blue-500" />}
              />
              <StatCard
                title="Active Listings"
                value={analytics.active}
                icon={<CheckCircle className="h-8 w-8 text-green-500" />}
              />
              <StatCard
                title="Out of Stock"
                value={analytics.outOfStock}
                icon={<XCircle className="h-8 w-8 text-red-500" />}
              />
            </div>

            {/* Controls */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                 <div className="flex flex-col lg:flex-row gap-4 w-full">
                    {/* Search Bar (50% Width) */}
                    <div className="w-full lg:w-1/2">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                    </div>

                    {/* Filters (50% Width) */}
                    <div className="w-full lg:w-1/2 flex flex-col sm:flex-row items-center gap-3">
                        {/* Category Filter (CRUD Enabled) */}
                        <div className="w-full">
                              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-full text-sm h-10 [&>span]:truncate">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent side="bottom" align="start" className="max-h-[300px] dark:bg-gray-900">
                                    <div className="p-1">
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.filter(cat => cat.is_active).map((cat) => (
                                            <SelectItem key={cat.id} value={cat.name}>
                                              {cat.name}
                                            </SelectItem>
                                        ))}
                                    </div>
                                    {/* Footer with CRUD Icons */}
                                    <div className="p-2 flex items-center justify-center gap-10 sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 z-10">
                                        <ActionIconButton 
                                          icon={Plus} 
                                          onClick={() => setIsAddCategoryModalOpen(true)} 
                                          variant="blue" 
                                        />
                                        <ActionIconButton 
                                          icon={Pencil} 
                                          onClick={() => setIsEditListCategoryOpen(true)} 
                                          variant="yellow" 
                                        />
                                        <ActionIconButton 
                                          icon={Trash2} 
                                          onClick={() => setIsManageCategoryOpen(true)} 
                                          variant="red" 
                                        />
                                    </div>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Status Filter */}
                        <div className="w-full">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full text-sm h-10 [&>span]:truncate">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent className="dark:bg-gray-900">
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
              </CardContent>
            </Card>

            {/* Table */}
            <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                 {isRefreshing && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-300 animate-slide"></div>
                 )}

                 <ProductTable
                    products={paginatedProducts}
                    onView={(p) => {
                        setSelectedProduct(p);
                        setIsDetailsOpen(true);
                    }}
                    onEdit={(p) => {
                        setSelectedProduct(p);
                        populateEditForm(p);
                        setIsEditOpen(true);
                    }}
                    onDelete={(p) => {
                        setSelectedProduct(p);
                        setIsDeleteOpen(true);
                    }}
                  />
                  
                  {filteredProducts.length > 0 && (
                    <PaginationControls
                      currentPage={currentPage}
                      totalPages={totalPages}
                      totalItems={filteredProducts.length}
                      itemsPerPage={ITEMS_PER_PAGE}
                      onPageChange={setCurrentPage}
                    />
                  )}

                  {filteredProducts.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-12">
                        <Package className="h-16 w-16 text-gray-300 mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">
                           {isAnyFilterActive 
                              ? "No products match your search criteria" 
                              : "No products found"}
                        </p>
                      </div>
                  )}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* ================= MODALS ================= */}

      {/* VIEW DETAILS MODAL */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="w-[95%] sm:max-w-[600px] max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Product Details</DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center justify-center py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="relative w-32 h-32 mb-4">
                  <div className="w-full h-full rounded-xl bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900/30 dark:to-blue-900/30 flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg overflow-hidden">
                    {selectedProduct.image ? (
                        <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
                    ) : (
                        <Package className="h-16 w-16 text-green-500 dark:text-green-400" />
                    )}
                  </div>
                </div>
                <div className="text-center px-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {formatCurrency(selectedProduct.price)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem 
                  label="Category" 
                  value={selectedProduct.category}
                  highlight={true}
                />
                <InfoItem 
                  label="Stock Status" 
                  value={
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${selectedProduct.in_stock
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}
                    >
                      {selectedProduct.in_stock ? `${selectedProduct.stock} Available` : "Out of Stock"}
                    </span>
                  }
                />
                <InfoItem 
                  label="Visibility" 
                  value={selectedProduct.is_active ? "Active (Public)" : "Inactive (Hidden)"}
                />
                  <InfoItem 
                  label="Featured" 
                  value={selectedProduct.featured ? "Yes" : "No"}
                />
                <InfoItem 
                  label="Description" 
                  value={selectedProduct.description}
                  fullWidth={true}
                  className="sm:col-span-2 text-justify"
                />
                <InfoItem 
                    label="Tags"
                    value={selectedProduct.tags.length > 0 ? selectedProduct.tags.join(", ") : "None"}
                    fullWidth={true}
                    className="sm:col-span-2"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ADD / EDIT PRODUCT MODAL */}
      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(open) => {
          if (!open) {
              setIsAddOpen(false);
              setIsEditOpen(false);
          }
      }}>
        <DialogContent className="w-[95%] sm:max-w-[600px] max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full">
          <DialogHeader>
            <DialogTitle>{isAddOpen ? "Add New Product" : "Edit Product"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input
                        value={formData.name}
                        onChange={(e) => handleFormChange("name", e.target.value)}
                        placeholder="Product name"
                    />
                </div>
                <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select
                        value={formData.category}
                        onValueChange={(value) => handleFormChange("category", value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-900">
                            {categories.filter(cat => cat.is_active).map((cat) => (
                                <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                    value={formData.description}
                    onChange={(e) => handleFormChange("description", e.target.value)}
                    placeholder="Product description..."
                    rows={3}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Price (₱) *</Label>
                    <Input
                        type="number"
                        value={formData.price}
                        onChange={(e) => handleFormChange("price", e.target.value)}
                        placeholder="0.00"
                    />
                </div>
                <div className="space-y-2">
                    <Label>Stock Quantity</Label>
                    <Input
                        type="number"
                        value={formData.stock}
                        onChange={(e) => handleFormChange("stock", e.target.value)}
                        placeholder="0"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>Image URL</Label>
                <div className="flex gap-2">
                    <Input
                        value={formData.image}
                        onChange={(e) => handleFormChange("image", e.target.value)}
                        placeholder="https://..."
                        className="flex-1"
                    />
                    <div className="relative overflow-hidden w-10 h-10 flex items-center justify-center bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors">
                        <ImageIcon className="h-5 w-5 text-gray-500" />
                        <Input 
                            type="file" 
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const form = new FormData();
                                form.append("image", file);
                                try {
                                    const res = await api.post("/marketplace/products/upload/", form);
                                    handleFormChange("image", res.data.image_url);
                                    showPopup("Uploaded", "Image uploaded successfully", "add");
                                } catch {
                                    showPopup("Error", "Image upload failed", "error");
                                }
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Tags (comma-separated)</Label>
                <Input
                    value={formData.tags}
                    onChange={(e) => handleFormChange("tags", e.target.value)}
                    placeholder="e.g. Technology, AI, Software"
                />
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-2">
                <div className="flex items-center space-x-2">
                    <Switch
                        id="form-featured"
                        checked={formData.featured}
                        onCheckedChange={(c) => handleFormChange("featured", c)}
                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 data-[state=unchecked]:dark:bg-gray-600 [&>span]:bg-white [&>span]:shadow-sm"
                    />
                    <Label htmlFor="form-featured">Featured</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="form-instock"
                        checked={formData.in_stock}
                        onCheckedChange={(c) => handleFormChange("in_stock", c)}
                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 data-[state=unchecked]:dark:bg-gray-600 [&>span]:bg-white [&>span]:shadow-sm"
                    />
                    <Label htmlFor="form-instock">In Stock</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="form-active"
                        checked={formData.is_active}
                        onCheckedChange={(c) => handleFormChange("is_active", c)}
                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 data-[state=unchecked]:dark:bg-gray-600 [&>span]:bg-white [&>span]:shadow-sm"
                    />
                    <Label htmlFor="form-active">Active Listing</Label>
                </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button variant="cancel" className="w-full sm:w-auto" onClick={() => {
                setIsAddOpen(false);
                setIsEditOpen(false);
            }}>
              Cancel
            </Button>
            <Button
              variant="confirm"
              disabled={isSubmitting}
              onClick={isAddOpen ? handleCreateProduct : handleUpdateProduct}
            >
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isAddOpen ? "Create Product" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE PRODUCT MODAL */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            <span className="font-semibold">{selectedProduct?.name}</span>? This action
            cannot be undone.
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 justify-end">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="w-full sm:w-auto"
              disabled={isSubmitting}
              onClick={handleDeleteProduct}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- CATEGORY CRUD MODALS --- */}

      {/* ADD CATEGORY MODAL */}
      <Dialog open={isAddCategoryModalOpen} onOpenChange={setIsAddCategoryModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <label htmlFor="cat-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Category Name
              </label>
              <input
                id="cat-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g. Software"
                className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddCategoryModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCategory} disabled={isCreatingLookup || !newCategoryName.trim()}>
              {isCreatingLookup ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MANAGE CATEGORIES MODAL (DELETE LIST) */}
      <Dialog open={isManageCategoryOpen} onOpenChange={setIsManageCategoryOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Delete Categories</DialogTitle>
            <p className="text-sm text-gray-500">Select a category to delete. This cannot be undone.</p>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto pr-2">
            {categories.length === 0 ? (
              <p className="text-center text-gray-500">No categories found.</p>
            ) : (
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors">
                    <span className="font-medium text-gray-700 dark:text-gray-200">{cat.name}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => initiateDeleteCategory(cat)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsManageCategoryOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT CATEGORIES LIST MODAL */}
      <Dialog open={isEditListCategoryOpen} onOpenChange={setIsEditListCategoryOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Categories</DialogTitle>
            <p className="text-sm text-gray-500">Select a category to rename.</p>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto pr-2">
            {categories.length === 0 ? (
              <p className="text-center text-gray-500">No categories found.</p>
            ) : (
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors">
                    <span className="font-medium text-gray-700 dark:text-gray-200">{cat.name}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                      onClick={() => initiateEditCategory(cat)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditListCategoryOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT CATEGORY VALUE MODAL (INPUT) */}
      <Dialog open={isEditCategoryValueOpen} onOpenChange={setIsEditCategoryValueOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <label htmlFor="edit-cat-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Name
              </label>
              <input
                id="edit-cat-name"
                value={editCategoryName}
                onChange={(e) => setEditCategoryName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditCategoryValueOpen(false)}>
              Cancel
            </Button>
            <Button variant="confirm" onClick={handleUpdateCategory} disabled={isCreatingLookup || !editCategoryName.trim()}>
              {isCreatingLookup ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CATEGORY CONFIRMATION MODAL */}
      <Dialog open={isCategoryDeleteConfirmOpen} onOpenChange={setIsCategoryDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600 dark:text-gray-300">
              Are you sure you want to delete the category{" "}
              <span className="font-bold text-gray-900 dark:text-white">"{categoryToDelete?.name}"</span>?
            </p>
            <p className="text-xs text-red-500 mt-2">
              Note: This might affect products assigned to this category.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCategoryDeleteConfirmOpen(false)} disabled={isCreatingLookup}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDeleteCategory} disabled={isCreatingLookup}>
              {isCreatingLookup ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* UNIFIED POPUP */}
      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="w-[95%] sm:max-w-[400px] flex flex-col items-center text-center p-6 gap-4 outline-none">
          
          {popupType === 'add' && (
            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center animate-bounce-short">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          )}
          
          {popupType === 'edit' && (
            <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center animate-bounce-short">
              <Pencil className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          )}

          {popupType === 'delete' && (
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center animate-bounce-short">
              <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          )}

          {popupType === 'error' && (
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center animate-bounce-short">
              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          )}
           
           {popupType === 'success' && (
            <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center animate-bounce-short">
              <CheckCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          )}

          <DialogHeader className="sm:text-center w-full">
            <DialogTitle className="text-xl font-bold text-center">{popupTitle}</DialogTitle>
          </DialogHeader>
          
          <div className="text-sm text-gray-600 dark:text-gray-300">
            {popupMessage}
          </div>
          
        </DialogContent>
      </Dialog>
      
      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes bounce-short {
           0%, 100% { transform: translateY(0); }
           50% { transform: translateY(-5px); }
        }
        .animate-bounce-short {
          animation: bounce-short 0.5s ease-in-out 1;
        }
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-slide {
          animation: slide 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

/* ================= COMPONENT HELPERS ================= */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
        {icon}
      </CardContent>
    </Card>
  );
}

interface InfoItemProps {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
  fullWidth?: boolean;
  className?: string;
}

function InfoItem({ label, value, highlight = false, fullWidth = false, className = "" }: InfoItemProps) {
  return (
    <div className={`${fullWidth ? 'sm:col-span-2' : ''} ${className}`}>
      <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </div>
      <div className={`text-sm ${highlight ? 'font-semibold text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-gray-100'}`}>
        {value}
      </div>
    </div>
  );
}

function ProductTable({
  products,
  onView,
  onEdit,
  onDelete,
}: {
  products: Product[];
  onView: (p: Product) => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
}) {
  return (
    <div className="overflow-x-auto [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-black/50 [&::-webkit-scrollbar-thumb]:rounded-full">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 dark:bg-gray-900">
          <tr>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              PRODUCT
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              CATEGORY
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              PRICE
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              STOCK
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              STATUS
            </th>
            <th className="px-6 py-3 text-left font-medium whitespace-nowrap">
              ACTIONS
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
              <td className="px-6 py-3 whitespace-nowrap">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200 dark:border-gray-600">
                        {p.image ? (
                            <img src={p.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                            <Package className="h-5 w-5 text-gray-400" />
                        )}
                    </div>
                    <div>
                        <div className="font-medium text-gray-900 dark:text-white">{p.name}</div>
                        {p.featured && (
                            <div className="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-0.5 rounded-md w-fit mt-1 flex items-center gap-1 font-semibold">
                                <Star size={8} fill="currentColor" /> Featured
                            </div>
                        )}
                    </div>
                </div>
              </td>
              <td className="px-6 py-3 dark:text-gray-300 whitespace-nowrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                    {p.category}
                </span>
              </td>
              <td className="px-6 py-3 font-medium dark:text-white whitespace-nowrap">
                {formatCurrency(p.price)}
              </td>
              <td className="px-6 py-3 whitespace-nowrap">
                 <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${p.in_stock && p.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="dark:text-gray-300">{p.stock} units</span>
                 </div>
              </td>
              <td className="px-6 py-3 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${p.is_active
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                    }`}
                >
                  {p.is_active ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-6 py-3 whitespace-nowrap">
                <div className="flex justify-start gap-2">
                  <button
                    onClick={() => onView(p)}
                    className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 transition-colors"
                  >
                    <Eye size={18} />
                  </button>

                  <button
                    onClick={() => onEdit(p)}
                    className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => onDelete(p)}
                    className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}