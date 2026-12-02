import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import AiChatWidget from '../components/ai/AiChatWidget';

/**
 * Shell A: Public layout with skip link, header navbar, main content, footer, and floating AI chatbot.
 */
export default function PublicLayout() {
  return (
    <div className="public-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="public-main">
        <Outlet />
      </main>

      <Footer />

      <AiChatWidget variant="floating" />
    </div>
  );
}
