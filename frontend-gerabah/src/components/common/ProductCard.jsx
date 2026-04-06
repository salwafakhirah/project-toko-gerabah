// src/components/common/ProductCard.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiEye } from 'react-icons/fi';

export default function ProductCard({ product, category, onAddToCart }) {
  const [imageError, setImageError] = useState(false);

  const formatRupiah = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getImageUrl = () => {
    if (!product.image || imageError) return null;
    return `http://localhost:4000/uploads/${product.image}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden group">
      <Link to={`/product/${product.id}`} className="block">
        {/* Image Container */}
        <div className="aspect-square bg-gray-100 relative overflow-hidden">
          {getImageUrl() ? (
            <img
              src={getImageUrl()}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl text-gray-300">🏺</span>
            </div>
          )}

          {/* Quick View Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <FiEye size={32} className="text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs text-gray-400 mb-1">{category}</p>
          <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 h-12">
            {product.name}
          </h3>
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-orange-600">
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
          <button
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product);
            }}
            disabled={product.stock === 0}
            className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 disabled:bg-gray-300 transition-colors flex items-center justify-center gap-2"
          >
            <FiShoppingCart />
            {product.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
          </button>
        </div>
      </Link>
    </div>
  );
}