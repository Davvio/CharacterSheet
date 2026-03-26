import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppThemeProvider } from './theme/ThemeContext';
import AppShell from './components/layout/AppShell';
import CharacterListPage from './pages/CharacterListPage';
import CharacterPage from './pages/CharacterPage';
import ImportPage from './pages/ImportPage';
import SettingsPage from './pages/SettingsPage';
import DiceRollerPage from './pages/DiceRollerPage';

export default function App() {
  return (
    <AppThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<CharacterListPage />} />
            <Route path="/character/:id" element={<CharacterPage />} />
            <Route path="/character/:id/:section" element={<CharacterPage />} />
            <Route path="/import" element={<ImportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/dice" element={<DiceRollerPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppThemeProvider>
  );
}
