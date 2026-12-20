import { NavLink, Route, Routes } from "react-router-dom";
import { ThemeToggle } from "./components/ThemeToggle";
import { FavoritesProvider } from "./context/FavoritesContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { FavoritesPage } from "./pages/FavoritesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { MealPlanPage } from "./pages/MealPlanPage";
import { PlanBuilderPage } from "./pages/PlanBuilderPage";
import { PrintRecipesPage } from "./pages/PrintRecipesPage";
import { PrintShoppingListPage } from "./pages/PrintShoppingListPage";
import { ShoppingListPage } from "./pages/ShoppingListPage";

function navLinkClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? "app-nav__link app-nav__link--active" : "app-nav__link";
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <FavoritesProvider>
          <header className="app-header no-print">
            <div className="app-header__inner">
              <NavLink to="/" className="app-logo">
                Recipe<span>Planner</span>
              </NavLink>
              <div className="app-header__right">
                <nav className="app-nav">
                  <NavLink to="/" end className={navLinkClassName}>
                    Plan meals
                  </NavLink>
                  <NavLink to="/history" className={navLinkClassName}>
                    History
                  </NavLink>
                  <NavLink to="/favorites" className={navLinkClassName}>
                    Favorites
                  </NavLink>
                </nav>
                <ThemeToggle />
              </div>
            </div>
          </header>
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
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
