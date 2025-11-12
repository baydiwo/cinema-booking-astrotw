import { useStore } from '@nanostores/react';
import { tokenStore, clearAllPersistence, setToken } from '../lib/stores';

export default function Header() {
  const token = useStore(tokenStore);

  function handleLogout() {
    // clear token & persisted data
    clearAllPersistence();
    // ensure tokenStore cleared
    setToken(null);
    // reload to reflect changes
    window.location.reload();
  }

  return (
    <>
      <header className="border-base-content/20 bg-base-100 py-0.25 top-0 z-10 w-full border-b mb-10">
        <nav className="navbar mx-auto max-w-7xl rounded-b-xl px-4 sm:px-6 lg:px-8">
          <div className="w-full flex lg:items-center lg:gap-2">
            <div className="navbar-start items-center justify-between">
              <div className="flex items-center gap-4">
                <a href="/" className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                    CB
                  </div>
                  <div>
                    <div className="text-lg font-semibold">Cinema By-U</div>
                    <div className="text-xs text-gray-500">Simple booking</div>
                  </div>
                </a>
              </div>
            </div>
            <div id="navbar-block-4" className="lg:navbar-center overflow-hidden font-medium flex">
              <div className="text-base-content flex gap-6 text-base max-lg:mt-4 lg:items-center">
                <a href="/" className="hover:text-primary nav-link">Home</a>
                <a href="/my-bookings" className="hover:text-primary nav-link">My Bookings</a>
                <a href="/cashier" className="hover:text-primary nav-link">Cashier</a>
              </div>
            </div>
            <div className="navbar-end flex items-center gap-2">
              {token ? (
                <>
                  <a href="/my-bookings" className="flex items-center gap-2 px-3 py-2 border rounded hover:bg-gray-50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A9 9 0 1118.88 6.196M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm">My Bookings</span>
                  </a>

                  <button onClick={handleLogout} className="px-3 py-2 bg-red-600 text-white rounded text-sm">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <a href="/login" className="btn btn-primary">Login</a>
                  <a href="/register" className="btn btn-secondary">Register</a>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
