import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 5000;

// Налаштування шляхів
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, 'data', 'recipes.json'); 

app.use(cors());
app.use(express.json());

// --- НОВИЙ РЯДОК: ДОЗВОЛЯЄМО ДОСТУП ДО ПАПКИ uploads ЯК ДО СТАТИКИ ---
// Тепер картинки будуть доступні за адресою http://localhost:5000/images/potatoes.jpg
app.use('/images', express.static(path.join(__dirname, 'uploads')));

// Ендпоінт для інгредієнтів (залишаємо без змін)
app.get('/api/ingredients', (req, res) => {
    try {
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const data = JSON.parse(rawData);
        const allIngredients = data.recipes.flatMap(recipe => recipe.ingredients);
        const uniqueIngredients = [...new Set(allIngredients)];
        res.json(uniqueIngredients);
    } catch (error) {
        res.status(500).json({ message: "Помилка сервера" });
    }
});

// Ендпоінт для пошуку (залишаємо логіку, але змінюємо шлях до картинок)
app.post('/api/recipes/search', (req, res) => {
    try {
        const { userIngredients } = req.body; 
        if (!userIngredients || !Array.isArray(userIngredients) || userIngredients.length === 0) {
            return res.json([]);
        }

        const rawData = fs.readFileSync(dataPath, 'utf8');
        const data = JSON.parse(rawData);
        const searchIngredients = userIngredients.map(i => i.toLowerCase().trim());

        const matchedRecipes = data.recipes.map(recipe => {
            const matches = recipe.ingredients.filter(ing => 
                searchIngredients.includes(ing.toLowerCase().trim())
            ).length;

            // --- ЗМІНА ТУТ: ФОРМУЄМО ЛОКАЛЬНИЙ ШЛЯХ ---
            // Кожен рецепт у JSON повинен мати поле "image_file"
            const imagePath = recipe.image_file ? `http://localhost:5000/images/${recipe.image_file}` : null;

            return { ...recipe, matchesCount: matches, image: imagePath }; // image_file -> image
        })
        .filter(recipe => recipe.matchesCount > 0)
        .sort((a, b) => b.matchesCount - a.matchesCount);

        res.json(matchedRecipes);
    } catch (error) {
        res.status(500).json({ message: "Помилка пошуку" });
    }
});

app.listen(PORT, () => {
    console.log(`Бекенд запущено: http://localhost:${PORT}`);
});