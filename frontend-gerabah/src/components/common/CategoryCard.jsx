import { FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function CategoryCard({ category, role, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800">{category.name}</h3>
          {category.description && (
            <p className="text-sm text-gray-500 mt-1">{category.description}</p>
          )}
        </div>
        
        {role === 'admin' && (
          <div className="flex gap-2">
            <button 
              onClick={() => onEdit(category)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <FiEdit2 size={18} />
            </button>
            <button 
              onClick={() => onDelete(category.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}