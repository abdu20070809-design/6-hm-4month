import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/products';

export function App() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage]= useState('');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(API_URL);
        setProducts(response.data);
      } catch (err) {
        setError('Ошибка при загрузке товаров. Проверь, запущен ли json-server.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || Number(price) <= 0) {
      setFormError('Заполните название, описание и укажите цену больше 0!');
      return;
    }

    setFormError('');

    const newProduct = {
      title: title.trim(),
      price: Number(price),
      description: description.trim(),
      image: image.trim() || 'https://placeholder.com',
    };

    try {
      const response = await axios.post(API_URL, newProduct);
      setProducts([...products, response.data]);
      setTitle('');
      setPrice('');
      setDescription('');
      setImage('');
    } catch (err) {
      setFormError('Не удалось сохранить товар на сервере.');
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setProducts(products.filter((product) => product.id !== id));
    } catch (err) {
      alert('Ошибка при удалении товара');
      console.error(err);
    }
  };

  const startEditing = (product) => {
    setEditingId(product.id);
    setEditTitle(product.title);
    setEditPrice(product.price);
    setEditDescription(product.description);
  };

  const handleSaveEdit = async (id) => {
    if (!editTitle.trim() || !editDescription.trim() || Number(editPrice) <= 0) {
      alert('Поля не должны быть пустыми, а цена должна быть больше 0');
      return;
    }

    try {
      const updatedFields = {
        title: editTitle.trim(),
        price: Number(editPrice),
        description: editDescription.trim(),
      };

      const response = await axios.patch(`${API_URL}/${id}`, updatedFields);

      setProducts(
        products.map((product) => (product.id === id ? response.data : product))
      );

      setEditingId(null);
    } catch (err) {
      alert('Ошибка при обновлении товара');
      console.error(err);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Mini Market</h1>

      <form
        onSubmit={handleAddProduct}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxWidth: '300px',
          marginBottom: '30px',
        }}
      >
        <h3>Добавить новый товар</h3>
        {formError && <p style={{ color: 'red', margin: 0 }}>{formError}</p>}

        <input
          type="text"
          placeholder="Название товара"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="number"
          placeholder="Цена"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <input
          type="text"
          placeholder="Описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="text"
          placeholder="Ссылка на фото (необязательно)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <button type="submit">Добавить</button>
      </form>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Поиск по названию..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ padding: '8px', width: '300px' }}
        />
      </div>

      {isLoading && <p>Загрузка товаров...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!isLoading && !error && filteredProducts.length === 0 && (
        <p>Товары не найдены.</p>
      )}

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            style={{ border: '1px solid #ccc', padding: '15px', width: '250px' }}
          >
            <img
              src={product.image}
              alt={product.title}
              style={{ width: '100%', height: '150px', objectFit: 'cover' }}
            />

            {editingId === product.id ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '10px',
                }}
              >
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button onClick={() => handleSaveEdit(product.id)}>Сохранить</button>
                  <button onClick={() => setEditingId(null)}>Отмена</button>
                </div>
              </div>
            ) : (
              <div>
                <h3>{product.title}</h3>
                <p>
                  <strong>Цена:</strong> {product.price} сом
                </p>
                <p>{product.description}</p>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button onClick={() => startEditing(product)}>Редактировать</button>
                  <button onClick={() => handleDeleteProduct(product.id)}>Удалить</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
