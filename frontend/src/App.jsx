import React, { useState, useEffect } from 'react';
import { Utensils, Search, CheckCircle } from 'lucide-react';
import './index.css';

function App() {
  const [availableIngredients, setAvailableIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Завантаження інгредієнтів з бекенду
  useEffect(() => {
    fetch('http://localhost:5000/api/ingredients')
      .then((res) => res.json())
      .then((data) => setAvailableIngredients(data))
      .catch((err) => console.error("Помилка завантаження інгредієнтів:", err));
  }, []);

  // Функція кліку на інгредієнт (розумне додавання/видалення)
  const toggleIngredient = (ingredient) => {
    // Перевіряємо, чи прийшов об'єкт з .name, чи просто рядок
    const ingName = typeof ingredient === 'object' ? ingredient.name : ingredient;

    if (selectedIngredients.includes(ingName)) {
      setSelectedIngredients(selectedIngredients.filter(i => i !== ingName));
    } else {
      setSelectedIngredients([...selectedIngredients, ingName]);
    }
  };

  // Запит до бекенду для пошуку рецептів
  const handleSearch = async () => {
    if (selectedIngredients.length === 0) {
      setRecipes([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/recipes/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIngredients: selectedIngredients })
      });
      const data = await response.json();
      setRecipes(data);
    } catch (error) {
      console.error("Помилка пошуку:", error);
    } finally {
      setLoading(false);
    }
  };

  // Викликаємо пошук автоматично при зміні вибраних продуктів
  useEffect(() => {
    handleSearch();
  }, [selectedIngredients]);

  return (
    <div className="App">
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <Utensils size={36} color="#d9534f" /> Шеф-Холодильник
        </h1>
        <p style={{ color: '#eedcd0' }}>Оберіть інгредієнти, щоб знайти рецепт.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '30px' }}>
        
        {/* Панель інгредієнтів (ліва колонка) */}
        <div className="ingredients-sidebar" style={{ position: 'sticky', top: '20px', alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '15px', color: '#ffb74d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={20} /> Ваші продукти
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {availableIngredients.map((ingredient, index) => {
              // Визначаємо відображуване ім'я (рядок чи властивість об'єкта)
              const name = typeof ingredient === 'object' ? ingredient.name : ingredient;
              const isSelected = selectedIngredients.includes(name);

              return (
                <button
                  key={typeof ingredient === 'object' ? (ingredient.id || index) : index}
                  onClick={() => toggleIngredient(ingredient)}
                  className={`ingredient-btn ${isSelected ? 'active' : ''}`}
                >
                  {isSelected && (
                    <CheckCircle size={14} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
                  )}
                  {name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Список рецептів (права колонка) */}
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Знайдено варіантів: {recipes.length}</h2>
          
          {loading && <p style={{ color: '#ffb74d' }}>Шукаємо смачне...</p>}
          
          {!loading && recipes.length === 0 && (
            <p style={{ color: '#eedcd0', textAlign: 'center', padding: '20px' }}>Оберіть продукти, щоб почати магію.</p>
          )}

          <div className="recipes-grid">
            {!loading && recipes.map((recipe) => (
              <div key={recipe.id} className="recipe-card">
                
                {/* Картинка, якщо бекенд її повертає */}
                {recipe.image && (
                  <img src={recipe.image} alt={recipe.title} />
                )}
                
                <div className="recipe-card-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3>{recipe.title}</h3>
                    {recipe.matchesCount !== undefined && (
                      <span style={{ fontSize: '0.8rem', color: '#15803d', backgroundColor: '#dcfce7', padding: '3px 8px', borderRadius: '6px', fontWeight: 'bold' }}>
                        Збігів: {recipe.matchesCount}
                      </span>
                    )}
                  </div>
                  
                  {/* Список інгредієнтів страви */}
                  <div style={{ marginBottom: '12px' }}>
                    {recipe.ingredients && recipe.ingredients.map((ing, idx) => {
                      const isMatched = selectedIngredients.includes(ing);
                      return (
                        <span key={idx} style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: isMatched ? '#dcfce7' : '#3d2723',
                          color: isMatched ? '#15803d' : '#eedcd0',
                          fontSize: '0.8rem',
                          marginRight: '5px',
                          marginBottom: '5px',
                          border: isMatched ? '1px solid #22c55e' : '1px solid #4a2f2a'
                        }}>
                          {ing}
                        </span>
                      );
                    })}
                  </div>
                  
                  {/* Інструкція приготування */}
                  <p style={{ margin: 0, fontSize: '0.95rem', color: '#eedcd0', lineHeight: '1.5' }}>
                    <strong style={{ color: '#ffffff' }}>Приготування:</strong> {recipe.instructions}
                  </p>
                </div>

              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;