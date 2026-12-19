import { Link, Route, Routes } from "react-router-dom";
import { FavoritesProvider } from "./context/FavoritesContext";
import { FavoritesPage } from "./pages/FavoritesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { MealPlanPage } from "./pages/MealPlanPage";
import { PlanBuilderPage } from "./pages/PlanBuilderPage";
import { PrintRecipesPage } from "./pages/PrintRecipesPage";
import { PrintShoppingListPage } from "./pages/PrintShoppingListPage";
import { ShoppingListPage } from "./pages/ShoppingListPage";

function App() {
  return (
    <FavoritesProvider>
      <nav className="app-nav no-print">
        <Link to="/">Plan meals</Link>
        <Link to="/history">History</Link>
        <Link to="/favorites">Favorites</Link>
      </nav>
      <Routes>
        <Route path="/" element={<PlanBuilderPage />} />
        <Route path="/plan/:id" element={<MealPlanPage />} />
        <Route path="/plan/:id/shopping-list" element={<ShoppingListPage />} />
        <Route path="/plan/:id/print/shopping-list" element={<PrintShoppingListPage />} />
        <Route path="/plan/:id/print/recipes" element={<PrintRecipesPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
      </Routes>
    </FavoritesProvider>
  );
}

export default App;
