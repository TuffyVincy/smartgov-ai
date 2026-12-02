import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { PortalProvider } from './context/PortalContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <PortalProvider>
          <AppRoutes />
        </PortalProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
