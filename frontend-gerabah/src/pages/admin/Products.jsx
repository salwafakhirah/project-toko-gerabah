import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import { 
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, 
  FiImage, FiEye, FiPackage, FiRefreshCw,
  FiChevronLeft, FiChevronRight, FiFilter,
  FiUpload, FiCheckCircle, FiAlertCircle
} from 'react-icons/fi';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [formErrors, setFormErrors] = useState({});
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    category_id: '',
    image: null
  });

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // FETCH DATA (dengan prefix /api)
  // ==========================================
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('📦 Fetching products and categories...');
      
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/api/products'),
        api.get('/api/categories')
      ]);
      
      setProducts(productsRes.data.data || []);
      setCategories(categoriesRes.data.data || []);
      console.log(`✅ Loaded ${productsRes.data.data?.length} products, ${categoriesRes.data.data?.length} categories`);
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      setError(error.response?.data?.message || 'Gagal mengambil data');
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // HANDLE IMAGE CHANGE
  // ==========================================
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('📸 Selected file:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      // Validasi ukuran file (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 2MB');
        return;
      }

      // Validasi tipe file
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Format file harus JPG, PNG, atau WebP');
        return;
      }

      setSelectedFile(file);
      setFormData({ ...formData, image: file });
      
      // Buat preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // ==========================================
  // VALIDATE FORM
  // ==========================================
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Nama produk harus diisi';
    if (!formData.price) errors.price = 'Harga harus diisi';
    if (formData.price && formData.price <= 0) errors.price = 'Harga harus lebih dari 0';
    if (!formData.stock) errors.stock = 'Stok harus diisi';
    if (formData.stock && formData.stock < 0) errors.stock = 'Stok tidak boleh negatif';
    if (!formData.category_id) errors.category_id = 'Kategori harus dipilih';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ==========================================
  // HANDLE SUBMIT (CREATE/UPDATE) - dengan prefix /api
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi
    if (!validateForm()) {
      toast.error('Harap periksa kembali form Anda');
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name.trim());
    formDataToSend.append('price', formData.price);
    formDataToSend.append('stock', formData.stock);
    formDataToSend.append('category_id', formData.category_id);
    
    // Tambahkan gambar hanya jika ada file baru
    if (selectedFile) {
      formDataToSend.append('image', selectedFile);
      console.log('📸 Upload gambar baru:', selectedFile.name);
    }

    try {
      setUploadProgress(10);
      setUploadStatus('Mengupload...');
      
      if (editingProduct) {
        // UPDATE PRODUCT
        console.log('📝 Updating product ID:', editingProduct.id);
        const response = await api.put(`/api/products/${editingProduct.id}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
        
        console.log('✅ Update response:', response.data);
        toast.success('Produk berhasil diupdate');
      } else {
        // CREATE PRODUCT
        console.log('📝 Creating new product');
        const response = await api.post('/api/products', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
        
        console.log('✅ Create response:', response.data);
        toast.success('Produk berhasil ditambahkan');
      }
      
      setUploadProgress(100);
      setUploadStatus('Upload selesai!');
      
      setTimeout(() => {
        setShowModal(false);
        resetForm();
        fetchData();
        setUploadProgress(0);
        setUploadStatus('');
      }, 1000);
      
    } catch (error) {
      console.error('❌ Submit error:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.status === 401) {
        toast.error('Sesi Anda telah habis, silakan login ulang');
      } else if (error.response?.status === 403) {
        toast.error('Anda tidak memiliki izin untuk melakukan ini');
      } else if (error.response?.status === 404) {
        toast.error('Endpoint produk tidak ditemukan. Pastikan backend berjalan dengan benar.');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Gagal menyimpan produk');
      }
      
      setUploadProgress(0);
      setUploadStatus('');
    }
  };

  // ==========================================
  // HANDLE DELETE - dengan prefix /api
  // ==========================================
  const handleDelete = async (id, productName) => {
    if (!window.confirm(`Yakin ingin menghapus produk "${productName}"?`)) return;
    
    try {
      console.log('🗑️ Deleting product ID:', id);
      await api.delete(`/api/products/${id}`);
      toast.success('Produk berhasil dihapus');
      fetchData();
    } catch (error) {
      console.error('❌ Delete error:', error);
      
      if (error.response?.status === 400) {
        toast.error('Produk tidak dapat dihapus karena sudah digunakan dalam transaksi');
      } else if (error.response?.status === 404) {
        toast.error('Produk tidak ditemukan');
      } else {
        toast.error(error.response?.data?.message || 'Gagal menghapus produk');
      }
    }
  };

  // ==========================================
  // VIEW DETAIL
  // ==========================================
  const handleViewDetail = (product) => {
    setViewingProduct(product);
    setShowDetailModal(true);
  };

  // ==========================================
  // RESET FORM
  // ==========================================
  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      stock: '',
      category_id: '',
      image: null
    });
    setSelectedFile(null);
    setImagePreview(null);
    setEditingProduct(null);
    setFormErrors({});
  };

  // ==========================================
  // OPEN EDIT MODAL
  // ==========================================
  const openEditModal = (product) => {
    console.log('📝 Editing product:', product);
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      stock: product.stock,
      category_id: product.category_id,
      image: null
    });
    setSelectedFile(null);
    setImagePreview(product.image ? `http://localhost:4000/uploads/${product.image}` : null);
    setFormErrors({});
    setShowModal(true);
  };

  // ==========================================
  // UTILITY FUNCTIONS
  // ==========================================
  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Tanpa Kategori';
  };

  const getImageUrl = (imageName) => {
    if (!imageName) return null;
    // Gunakan base URL dari environment atau default localhost
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    return `${baseUrl}/uploads/${imageName}`;
  };

  const formatRupiah = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // ==========================================
  // FILTERING, SORTING & PAGINATION
  // ==========================================
  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory ? p.category_id === parseInt(selectedCategory) : true;
      const matchesPriceMin = priceRange.min ? p.price >= parseInt(priceRange.min) : true;
      const matchesPriceMax = priceRange.max ? p.price <= parseInt(priceRange.max) : true;
      
      return matchesSearch && matchesCategory && matchesPriceMin && matchesPriceMax;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest': return b.id - a.id;
        case 'oldest': return a.id - b.id;
        case 'priceLow': return a.price - b.price;
        case 'priceHigh': return b.price - a.price;
        case 'nameAsc': return a.name.localeCompare(b.name);
        case 'nameDesc': return b.name.localeCompare(a.name);
        default: return b.id - a.id;
      }
    });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <FiAlertCircle size={64} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Gagal Memuat Data</h2>
        <p className="text-gray-500 mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
          <p className="text-sm text-gray-500 mt-1">
            Total {filteredProducts.length} produk
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Refresh"
          >
            <FiRefreshCw size={18} />
          </button>
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <FiPlus /> Tambah Produk
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Cari produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Filter Toggle Button (Mobile) */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 rounded-lg"
          >
            <FiFilter /> Filter
          </button>

          {/* Filters (Desktop) */}
          <div className="hidden lg:flex gap-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 min-w-[150px]"
            >
              <option value="">Semua Kategori</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 min-w-[150px]"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="priceLow">Harga Terendah</option>
              <option value="priceHigh">Harga Tertinggi</option>
              <option value="nameAsc">Nama A-Z</option>
              <option value="nameDesc">Nama Z-A</option>
            </select>

            <input
              type="number"
              placeholder="Min Harga"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
              className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="number"
              placeholder="Max Harga"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
              className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="lg:hidden mt-4 space-y-3 border-t pt-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Semua Kategori</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="priceLow">Harga Terendah</option>
              <option value="priceHigh">Harga Tertinggi</option>
              <option value="nameAsc">Nama A-Z</option>
              <option value="nameDesc">Nama Z-A</option>
            </select>

            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="number"
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setPriceRange({ min: '', max: '' });
                setSortBy('newest');
                setShowFilters(false);
              }}
              className="w-full px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* Products Grid */}
      {currentItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {currentItems.map(product => (
              <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all group">
                {/* Image */}
                <div 
                  className="aspect-square bg-gray-100 relative cursor-pointer overflow-hidden"
                  onClick={() => handleViewDetail(product)}
                >
                  {product.image ? (
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/300?text=🏺';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiPackage size={48} className="text-gray-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <FiEye size={32} className="text-white" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-1 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-2">{getCategoryName(product.category_id)}</p>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-lg font-bold text-purple-600">
                      {formatRupiah(product.price)}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      product.stock > 10 ? 'bg-green-100 text-green-700' :
                      product.stock > 0 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      Stok: {product.stock}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetail(product)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-1 text-sm"
                    >
                      <FiEye size={14} /> Detail
                    </button>
                    <button
                      onClick={() => openEditModal(product)}
                      className="flex-1 bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700 flex items-center justify-center gap-1 text-sm"
                    >
                      <FiEdit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id, product.name)}
                      className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 flex items-center justify-center gap-1 text-sm"
                    >
                      <FiTrash2 size={14} /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronLeft size={20} />
              </button>
              
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-4 py-2 rounded-lg ${
                    currentPage === i + 1
                      ? 'bg-purple-600 text-white'
                      : 'border hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <FiPackage size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {searchTerm || selectedCategory || priceRange.min || priceRange.max 
              ? 'Produk tidak ditemukan' 
              : 'Belum ada produk'}
          </h3>
          <p className="text-gray-500">
            {searchTerm || selectedCategory || priceRange.min || priceRange.max 
              ? 'Coba kata kunci atau filter lain' 
              : 'Klik tombol "Tambah Produk" untuk memulai'}
          </p>
          {(searchTerm || selectedCategory || priceRange.min || priceRange.max) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setPriceRange({ min: '', max: '' });
              }}
              className="mt-4 text-purple-600 hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>
      )}

      {/* Modal Form (Tambah/Edit) */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header Modal */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                </h2>
                <button onClick={() => { setShowModal(false); resetForm(); }}>
                  <FiX size={24} className="text-gray-500 hover:text-gray-700" />
                </button>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 text-center">
                    {uploadStatus} {uploadProgress}%
                  </p>
                </div>
              )}

              {uploadProgress === 100 && (
                <div className="mb-4 p-2 bg-green-100 text-green-700 rounded-lg flex items-center gap-2">
                  <FiCheckCircle />
                  <span>Upload selesai! Menyimpan data...</span>
                </div>
              )}

              <form onSubmit={handleSubmit} encType="multipart/form-data">
                <div className="space-y-4">
                  {/* Upload Gambar */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gambar Produk
                    </label>
                    
                    {/* Preview Gambar */}
                    {imagePreview && (
                      <div className="mb-3 relative w-32 h-32">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-lg border-2 border-purple-600"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(null);
                            setSelectedFile(null);
                            setFormData({...formData, image: null});
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    )}

                    {/* Upload Area */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-600 transition-colors">
                      <input
                        type="file"
                        id="image"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label htmlFor="image" className="cursor-pointer">
                        <FiImage className="mx-auto text-4xl text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-semibold text-purple-600">Klik untuk upload</span> atau drag and drop
                        </p>
                        <p className="text-xs text-gray-400">
                          Format: JPG, PNG, WebP (Max 2MB)
                        </p>
                      </label>
                    </div>
                  </div>

                  {/* Nama Produk */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Produk
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                        formErrors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    />
                    {formErrors.name && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  {/* Kategori */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kategori
                    </label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                        formErrors.category_id ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    >
                      <option value="">Pilih Kategori</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    {formErrors.category_id && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.category_id}</p>
                    )}
                  </div>

                  {/* Harga dan Stok */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Harga (Rp)
                      </label>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                          formErrors.price ? 'border-red-500' : 'border-gray-300'
                        }`}
                        required
                        min="0"
                      />
                      {formErrors.price && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.price}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Stok
                      </label>
                      <input
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({...formData, stock: e.target.value})}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                          formErrors.stock ? 'border-red-500' : 'border-gray-300'
                        }`}
                        required
                        min="0"
                      />
                      {formErrors.stock && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.stock}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tombol Submit */}
                <div className="flex gap-2 mt-6">
                  <button
                    type="submit"
                    disabled={uploadProgress > 0 && uploadProgress < 100}
                    className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploadProgress > 0 && uploadProgress < 100 
                      ? 'Mengupload...' 
                      : editingProduct ? 'Update Produk' : 'Simpan Produk'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Produk */}
      {showDetailModal && viewingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Detail Produk</h2>
                <button onClick={() => setShowDetailModal(false)}>
                  <FiX size={24} className="text-gray-500 hover:text-gray-700" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Image */}
                <div>
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    {viewingProduct.image ? (
                      <img
                        src={getImageUrl(viewingProduct.image)}
                        alt={viewingProduct.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiPackage size={64} className="text-gray-300" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Nama Produk</p>
                    <p className="text-lg font-semibold text-gray-800">{viewingProduct.name}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Kategori</p>
                    <p className="text-base text-gray-700">{getCategoryName(viewingProduct.category_id)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Harga</p>
                    <p className="text-xl font-bold text-purple-600">{formatRupiah(viewingProduct.price)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Stok</p>
                    <p className={`text-base font-medium ${
                      viewingProduct.stock > 10 ? 'text-green-600' :
                      viewingProduct.stock > 0 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {viewingProduct.stock} unit
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">ID Produk</p>
                    <p className="text-sm text-gray-600">#{viewingProduct.id}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Tanggal Ditambahkan</p>
                    <p className="text-sm text-gray-600">
                      {viewingProduct.created_at ? new Date(viewingProduct.created_at).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    openEditModal(viewingProduct);
                  }}
                  className="flex-1 bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700"
                >
                  <FiEdit2 className="inline mr-2" /> Edit Produk
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Yakin ingin menghapus produk "${viewingProduct.name}"?`)) {
                      handleDelete(viewingProduct.id, viewingProduct.name);
                      setShowDetailModal(false);
                    }
                  }}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
                >
                  <FiTrash2 className="inline mr-2" /> Hapus Produk
                </button>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}