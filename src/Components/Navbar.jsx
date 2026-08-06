import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Menu, X, Globe2, ChevronRight, ShieldCheck, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const logo = "/mainlogo.png";

const COMPANY = {
  name: "Bookooda",
  address: "Islamabad, Pakistan"
};

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/search", label: "Browse Agents" },
  { to: "/about", label: "About Us" },
  { to: "/support", label: "Support" },
  { to: "/contact", label: "Contact Us" }
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const isHome = location.pathname === "/";
  const isLight = scrolled || !isHome;

  const ROLE_DASHBOARD_MAP = {
    customer: '/dashboard/user',
    agent: '/dashboard/agent',
    car_rental: '/car-rental/dashboard',
    admin: '/dashboard/admin',
  };

  const handleGoDashboard = () => {
    navigate(ROLE_DASHBOARD_MAP[user?.role] || '/dashboard/user');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 z-[100] mx-auto w-[96%] max-w-7xl transition-all duration-500 ${
          scrolled
            ? "top-1.5 md:top-2 h-14 md:h-16 rounded-2xl md:rounded-[2rem] backdrop-blur-lg shadow-xl"
            : isHome
            ? "top-2 md:top-4 h-14 md:h-16 rounded-2xl md:rounded-[2rem] backdrop-blur-md shadow-lg"
            : "top-1.5 md:top-2 h-14 md:h-16 rounded-2xl md:rounded-[2rem] backdrop-blur-md shadow-md"
        } ${
          isLight
            ? "bg-white/90 border border-slate-200/80 text-slate-800"
            : "bg-black/20 md:bg-white/10 border border-white/10 text-white"
        }`}
      >
        <div className="px-4 md:px-6 mx-auto flex h-full items-center justify-between gap-2 xl:gap-4 w-full">
          <Link to="/" className="group flex flex-shrink-0 items-center gap-1.5 md:gap-2">
            <img
              src={logo}
              alt={COMPANY.name}
              className={`${
                scrolled ? "h-9" : "h-11"
              } w-auto object-contain transition-all duration-500 group-hover:scale-105`}
            />
            <div className="hidden sm:block border-l border-white/30 h-8 mx-1" />
            <span className="leading-tight flex flex-col justify-center">
              <span
                className={`block text-base md:text-lg xl:text-xl font-black tracking-tight whitespace-nowrap transition-colors duration-300 ${
                  isLight ? "text-blue-600" : "text-white"
                }`}
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                Book<span className={isLight ? "text-orange-500" : "text-orange-400"}>ooda</span>
              </span>
              <span className={`hidden xl:block text-[9px] font-bold uppercase tracking-[0.25em] transition-colors duration-300 ${
                isLight ? "text-slate-500" : "text-white/80"
              }`}>
                Travel Agent Marketplace
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `group relative px-3 py-2 rounded-full text-xs xl:text-sm font-semibold tracking-wide transition-all duration-300 whitespace-nowrap ${
                    isActive
                      ? isLight
                        ? "text-blue-600 font-bold"
                        : "text-white font-bold"
                      : isLight
                      ? "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative z-10">{l.label}</span>
                    {/* Active Underline */}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full transition-transform duration-300 ${
                        isLight ? "bg-blue-600" : "bg-orange-400"
                      } ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
            {/* Desktop SSL Certified Highlight Popup */}
            <div className={`relative group/ssl flex items-center justify-center h-10 w-10 shrink-0 rounded-full border transition-all duration-300 cursor-help ${
              isLight
                ? "border-emerald-500/20 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
            }`}>
              <ShieldCheck
                size={18}
                className="text-emerald-500 transition-transform duration-300 group-hover/ssl:scale-110 relative z-10"
              />
              <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping opacity-30" />

              {/* Hover Pop-up Tooltip */}
              <div className="absolute top-full mt-4 right-0 w-64 origin-top-right scale-95 opacity-0 invisible group-hover/ssl:visible group-hover/ssl:scale-100 group-hover/ssl:opacity-100 transition-all duration-300 z-[200]">
                {/* Invisible hover bridge to prevent un-hovering */}
                <div className="absolute -top-4 left-0 w-full h-4" />
                
                <div className="rounded-2xl bg-[#0f172a]/95 backdrop-blur-xl border border-emerald-500/20 shadow-2xl shadow-emerald-900/20 p-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
                  <div className="relative z-10 flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)]">
                      <ShieldCheck size={20} />
                    </div>
                    <div className="flex flex-col text-left pt-0.5">
                      <h4 className="text-sm font-bold text-white leading-none">SSL Certified</h4>
                      <p className="text-[11px] text-white/70 leading-relaxed mt-1.5">
                        Your connection is protected with industry-standard 256-bit encryption.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              className={`transition-all duration-300 text-xs xl:text-sm font-bold hover:scale-105 active:scale-95 ${
                isLight
                  ? "text-slate-600 hover:text-blue-600"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Contact Us
            </Link>

            {/* Separator Line */}
            <div className={`h-5 w-px self-center ${isLight ? "bg-slate-200" : "bg-white/20"}`} />

            {/* Separate Capsule for Login & Register — or user menu when logged in */}
            {isAuthenticated ? (
              <div className={`flex items-center gap-2 p-1 pl-3 rounded-full border transition-all duration-300 ${
                isLight
                  ? "bg-slate-100/60 border-slate-200/80 shadow-sm"
                  : "bg-white/10 border-white/10"
              }`}>
                <button
                  onClick={handleGoDashboard}
                  className={`flex items-center gap-2 text-xs xl:text-sm font-bold transition-all duration-200 ${
                    isLight ? "text-slate-700 hover:text-blue-600" : "text-white hover:text-white/90"
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    {(user?.name || 'U').charAt(0).toUpperCase()}
                  </span>
                  {user?.name?.split(' ')[0] || 'Account'}
                </button>
                <button
                  onClick={logout}
                  className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold transition-all duration-200 ${
                    isLight ? "text-slate-500 hover:text-red-600" : "text-white/80 hover:text-white"
                  }`}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className={`flex items-center gap-1 p-1 rounded-full border transition-all duration-300 ${
                isLight
                  ? "bg-slate-100/60 border-slate-200/80 shadow-sm"
                  : "bg-white/10 border-white/10"
              }`}>
                <Link
                  to="/auth"
                  state={{ mode: 'login' }}
                  className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold transition-all duration-200 ${
                    isLight
                      ? "text-slate-700 hover:text-blue-600"
                      : "text-white hover:text-white/90"
                  }`}
                >
                  Login
                </Link>

                <Link
                  to="/auth"
                  state={{ mode: 'signup' }}
                  className={`px-4 py-1.5 rounded-full text-xs xl:text-sm font-bold shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 ${
                    isLight
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/10"
                      : "bg-orange-500 text-white hover:bg-orange-600 shadow-orange-500/10"
                  }`}
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setOpen(true)}
            className={`lg:hidden shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-95 ${
              isLight
                ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
            }`}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 240 }}
              className="absolute right-0 top-0 h-full w-[86%] max-w-sm bg-background shadow-elevated z-[151]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between border-b border-border px-6 py-5">
                  <div className="flex items-center gap-3">
                    <img src={logo} alt={COMPANY.name} className="h-8 w-auto" />
                    <span
                      className="font-black tracking-tight text-lg text-blue-600"
                      style={{ fontFamily: "'Poppins', sans-serif" }}
                    >
                      Book<span className="text-orange-500">ooda</span>
                    </span>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={20} />
                  </button>
                </div>

                <nav className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  <div className="space-y-1">
                    {NAV_LINKS.map((l, i) => (
                      <motion.div
                        key={l.to}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 + 0.1 }}
                      >
                        <NavLink
                          to={l.to}
                          end={l.to === "/"}
                          className={({ isActive }) =>
                            `flex items-center justify-between rounded-xl px-5 py-4 text-sm font-semibold transition-colors ${
                              isActive ? "bg-blue-50 text-blue-600" : "text-foreground/80 hover:bg-muted"
                            }`
                          }
                          onClick={() => setOpen(false)}
                        >
                          {l.label}
                          <ChevronRight size={18} className="opacity-40" />
                        </NavLink>
                      </motion.div>
                    ))}
                  </div>
                </nav>

                <div className="p-6 border-t border-border bg-muted/30 space-y-4">
                  {/* Login/Register or user menu on Mobile */}
                  {isAuthenticated ? (
                    <div className="flex items-center gap-2 p-1.5 rounded-2xl border bg-slate-100 border-slate-200">
                      <button
                        onClick={() => { setOpen(false); handleGoDashboard(); }}
                        className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-all"
                      >
                        {user?.name?.split(' ')[0] || 'Dashboard'}
                      </button>
                      <button
                        onClick={() => { setOpen(false); logout(); }}
                        className="flex-1 text-center py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
                      >
                        Logout
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-1.5 rounded-2xl border bg-slate-100 border-slate-200">
                      <Link
                        to="/auth"
                        state={{ mode: 'login' }}
                        className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-all"
                        onClick={() => setOpen(false)}
                      >
                        Login
                      </Link>
                      <Link
                        to="/auth"
                        state={{ mode: 'signup' }}
                        className="flex-1 text-center py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-500/10 hover:bg-blue-700 transition-all"
                        onClick={() => setOpen(false)}
                      >
                        Register
                      </Link>
                    </div>
                  )}

                  <Link
                    to="/contact"
                    className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-transform active:scale-[0.98]"
                    onClick={() => setOpen(false)}
                  >
                    Contact Us <ChevronRight size={18} />
                  </Link>

                  {/* Mobile Menu SSL Certified Badge */}
                  <div className="mt-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 leading-none">
                        SSL Certified Secure
                      </span>
                      <span className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 mt-1">
                        256-bit Encryption Active
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                      <div className="h-1 w-1 rounded-full bg-primary" /> {COMPANY.address}
                    </div>
                    <p className="text-[10px] text-muted-foreground/60 text-center uppercase tracking-widest font-bold">
                      &copy; {new Date().getFullYear()} {COMPANY.name}
                    </p>
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}