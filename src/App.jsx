import React, { useState, useEffect } from "react";
import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [activeTab, setActiveTab] = useState('marcas');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
   
  const config = {
    marcas: {
      title: 'Marcas',
      endpoint: '/marcas',
      fields: [
        {name: 'nombre', label: 'Nombre', type: 'text', required: true},
        {name: 'descripcion', label: 'Descripción', type: 'textarea', required: false},
        {name: 'activo', label: 'Activo', type: 'checkbox', required: false}
      ]
    },
    categorias: {
      title: 'Categorías',
      endpoint: '/categorias',
      fields: [
        {name: 'nombre', label: 'Nombre', type: 'text', required: true},
        {name: 'descripcion', label: 'Descripción', type: 'textarea', required: false},
        {name: 'activo', label: 'Activo', type: 'checkbox', required: false}
      ]
    },
    proveedores: {
      title: 'Proveedores',
      endpoint: '/proveedores',
      fields: [
        {name: 'nombre', label: 'Nombre', type: 'text', required: true},
        {name: 'contacto', label: 'Contacto', type: 'text', required: false},
        {name: 'telefono', label: 'Teléfono', type: 'text', required: false},
        {name: 'email', label: 'Email', type: 'email', required: true},
        {name: 'direccion', label: 'Dirección', type: 'textarea', required: false},
        {name: 'activo', label: 'Activo', type: 'checkbox', required: false}
      ]
    }
  };

  const currentConfig = config[activeTab];

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}${currentConfig.endpoint}`);
      if (response.data && response.data.data) {
        setData(response.data.data);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error al cargar:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleCreate = () => {
    setEditingItem(null);
    const initialForm = {};
    currentConfig.fields.forEach(field => {
      if (field.type === 'checkbox') {
        initialForm[field.name] = true;
      } else {
        initialForm[field.name] = '';
      }
    });
    setFormData(initialForm);
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    const formDataCopy = {};
    currentConfig.fields.forEach(field => {
      formDataCopy[field.name] = item[field.name];
    });
    setFormData(formDataCopy);
    setShowModal(true);
  };

  const handleSave = async () => {
    for (const field of currentConfig.fields) {
      if (field.required && !formData[field.name]) {
        alert(`El campo "${field.label}" es obligatorio`);
        return;
      }
    }

    setLoading(true);
    try {
      const dataToSend = {};
      currentConfig.fields.forEach(field => {
        dataToSend[field.name] = formData[field.name];
      });

      if (editingItem) {
        await axios.put(`${API_URL}${currentConfig.endpoint}/${editingItem.id}`, dataToSend);
        alert('Actualizado exitosamente');
      } else {
        await axios.post(`${API_URL}${currentConfig.endpoint}`, dataToSend);
        alert('Creado exitosamente');
      }
      setShowModal(false);
      loadData();
    } catch (error) {
      console.error('Error:', error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else if (error.response?.data?.errors) {
        const errors = Object.values(error.response.data.errors).flat();
        alert(errors.join('\n'));
      } else {
        alert('Error al guardar. Revisa la consola F12');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, nombre) => {
    if (confirm(`¿Eliminar ${nombre}?`)) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}${currentConfig.endpoint}/${id}`);
        alert('Eliminado exitosamente');
        loadData();
      } catch (error) {
        console.error('Error:', error);
        if (error.response?.data?.message) {
          alert(error.response.data.message);
        } else {
          alert('Error al eliminar');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const renderField = (field) => {
    switch(field.type) {
      case 'textarea':
        return (
          <textarea
            name={field.name}
            value={formData[field.name] || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows="3"
            placeholder={`Ingrese ${field.label.toLowerCase()}`}
          />
        );
      case 'checkbox':
        return (
          <input
            type="checkbox"
            name={field.name}
            checked={formData[field.name] === true || formData[field.name] === 1 || formData[field.name] === '1'}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.checked })}
            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
          />
        );
      default:
        return (
          <input
            type={field.type}
            name={field.name}
            value={formData[field.name] || ''}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder={`Ingrese ${field.label.toLowerCase()}`}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-indigo-600 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold">Panel Administración - Parcial 2</h1>
          </div>
        </div>
      </nav>

      <div className="bg-white shadow">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            {Object.keys(config).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {config[tab].title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow">
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">{currentConfig.title}</h2>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center"
            >
              <span className="mr-2">+</span>
              Agregar {currentConfig.title.slice(0, -1)}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-500">Cargando...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    {currentConfig.fields.map(field => (
                      <th key={field.name} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {field.label}
                      </th>
                    ))}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan={currentConfig.fields.length + 2} className="px-6 py-12 text-center text-gray-500">
                        No hay datos registrados
                      </td>
                    </tr>
                  ) : (
                    data.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-500">{item.id}</td>
                        {currentConfig.fields.map(field => (
                          <td key={field.name} className="px-6 py-4 text-sm text-gray-900">
                            {field.type === 'checkbox' ? (
                              <span className={`px-2 py-1 text-xs rounded-full ${item[field.name] ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {item[field.name] ? 'Activo' : 'Inactivo'}
                              </span>
                            ) : (
                              item[field.name] || '-'
                            )}
                          </td>
                        ))}
                        <td className="px-6 py-4 text-sm space-x-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            ✏️ Editar
                          </button>
                          <button
                            onClick={() => handleDelete(item.id, item.nombre)}
                            className="text-red-600 hover:text-red-900"
                          >
                            🗑️ Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingItem ? `Editar ${currentConfig.title.slice(0, -1)}` : `Nuevo ${currentConfig.title.slice(0, -1)}`}
            </h3>
            <div className="space-y-4">
              {currentConfig.fields.map(field => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;