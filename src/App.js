import './App.css';
import { Route, Switch, Router } from 'wouter';
import { useEffect, useState } from 'react';

import Menu from './pages/Menu';
import Galeria from './pages/Galeria';
import Promociones from './pages/Eventos';
import Wallet from './pages/Wallet';
import OrderReady from './pages/OrderReady';
import Membership from './pages/Membership';
import Membresia from './pages/Membresia';
import Bebidas from './pages/Bebidas';
import Alimentos from './pages/Alimentos';
import Welcome from './components/pc/Welcome';
import DoodleBackground from './components/pc/DoodleBackground';
import ModalSuccessMobile from './components/pc/ModalSuccessMobile';
import SalesHistoryModal from './components/pc/SalesHistoryModal';
import AccessChoice from './pages/AccessChoice';
import Login from './pages/Login';
import { useCartStore } from './cartStore';
import { fetchOrderById, normalizeRecoveredOrder } from './utils/orderRecovery';

function App() {
  // Estado para controlar si se muestra la pantalla de bienvenida
  const [showWelcome, setShowWelcome] = useState(true);

  // Sesión: se restaura desde sessionStorage antes del primer render.
  const [sessionReady, setSessionReady] = useState(() => useCartStore.getState().initializeFromSession());
  const [accessMode, setAccessMode] = useState('choice');
  const customerId = useCartStore(state => state.customerId);
  const isGuest = useCartStore(state => state.isGuest);
  const showSuccess = useCartStore(state => state.showSuccess);
  const showHistory = useCartStore(state => state.showHistory);
  const closeHistory = useCartStore(state => state.closeHistory);
  const orderData = useCartStore(state => state.orderData);
  const customerName = useCartStore(state => state.customerName);
  const restoreActiveOrder = useCartStore(state => state.restoreActiveOrder);
  const closeSuccess = useCartStore(state => state.closeSuccess);
  const setOrderData = useCartStore(state => state.setOrderData);
  const fetchSalesHistory = useCartStore(state => state.fetchSalesHistory);
  const refreshCustomer = useCartStore(state => state.refreshCustomer);
  const fetchPointsConfig = useCartStore(state => state.fetchPointsConfig);
  const syncActiveOrder = useCartStore(state => state.syncActiveOrder);
  const authIntent = useCartStore(state => state.authIntent);
  const clearAuthIntent = useCartStore(state => state.clearAuthIntent);

  // Recuperar la orden activa (incluso si se cerró la app) y refrescarla
  // desde el endpoint por id cuando ya esté disponible.
  useEffect(() => {
    restoreActiveOrder();
    const activeOrderId = useCartStore.getState().activeOrderId;
    if (!activeOrderId) return;
    fetchOrderById(activeOrderId)
      .then(data => {
        const current = useCartStore.getState().orderData;
        const merged = normalizeRecoveredOrder(data, current || {});
        if (merged) setOrderData(merged);
      })
      .catch(error => console.error('Error al recuperar la orden activa:', error));
  }, [restoreActiveOrder, setOrderData]);

  // Datos en vivo cada 5 segundos, igual que el menú: historial, saldo de puntos y
  // estado del pedido activo. Así un cambio hecho en la tienda se refleja aquí.
  useEffect(() => {
    const tick = () => {
      if (customerId) {
        fetchSalesHistory({ limit: 100, offset: 0 });
        refreshCustomer();
      }
      syncActiveOrder();
    };
    tick();
    const intervalId = setInterval(tick, 5000);
    return () => clearInterval(intervalId);
  }, [customerId, fetchSalesHistory, refreshCustomer, syncActiveOrder]);

  useEffect(() => {
    fetchPointsConfig();
  }, [fetchPointsConfig]);

  // Usar el store para el estado de la tienda
  const setStoreOpen = useCartStore(state => state.setStoreOpen);

  // Función para obtener el status de la tienda
  const fetchStoreStatus = () => {
    fetch('https://kikoi-management.mindnt.com.mx/settings/store-status')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStoreOpen(data.store_open);
        }
      })
      .catch(err => console.error('Error al obtener status de la tienda:', err));
  };

  // Polling cada 3 segundos para el status de la tienda
  useEffect(() => {
    // Carga inicial
    fetchStoreStatus();

    // Polling cada 3 segundos
    const intervalId = setInterval(() => {
      fetchStoreStatus();
    }, 3000);

    // Limpiar el intervalo al desmontar
    return () => clearInterval(intervalId);
  }, []);

  // Cerrar sesión vuelve a mostrar el acceso.
  useEffect(() => {
    if (!customerId && !isGuest) {
      setSessionReady(false);
      setAccessMode('choice');
    }
  }, [customerId, isGuest]);

  // El carrito pide iniciar sesión o registrarse para levantar un pedido. Va después del efecto
  // anterior para que la intención reemplace la pantalla de elección.
  useEffect(() => {
    if (!authIntent) return;
    setSessionReady(false);
    setAccessMode(authIntent === 'register' ? 'register' : 'client');
    clearAuthIntent();
  }, [authIntent, clearAuthIntent]);

  // Ocultar pantalla de bienvenida después de 2 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const renderScreen = (children) => (
    <>
      <DoodleBackground />
      <div className="relative z-10 isolate">{children}</div>
      <ModalSuccessMobile
        isOpen={showSuccess}
        orderData={orderData}
        customerName={customerName}
        onClose={closeSuccess}
      />
      <SalesHistoryModal isOpen={showHistory} onClose={closeHistory} />
    </>
  );

  // Si se debe mostrar la pantalla de bienvenida
  if (showWelcome) {
    return <Welcome />;
  }

  // Elección de acceso: cliente (login/registro) o invitado.
  if (!sessionReady) {
    if (accessMode === 'choice') {
      return renderScreen(
        <AccessChoice
          onClient={() => setAccessMode('client')}
          onRegister={() => setAccessMode('register')}
          onGuest={() => { setSessionReady(true); setAccessMode('choice'); }}
        />
      );
    }
    return renderScreen(
      <Login
        initialMode={accessMode === 'register' ? 'register' : 'search'}
        onSuccess={() => {
          setSessionReady(true);
          setAccessMode('choice');
        }}
      />
    );
  }

  return renderScreen(
    <Router base="/KiKOI-webpage">
      <Switch>
        <Route path="/" component={Menu} />
        <Route path="/menu" component={Menu} />
        <Route path="/galeria" component={Galeria} />
        <Route path="/promociones" component={Promociones} />
        <Route path="/wallet" component={Wallet} />
        <Route path="/membership" component={Membership} />
        <Route path="/membresia" component={Membresia} />
        <Route path="/bebidas" component={Bebidas} />
        <Route path="/alimentos" component={Alimentos} />
        <Route path="/order-ready" component={OrderReady} />
      </Switch>
    </Router>
  );
}

export default App;
