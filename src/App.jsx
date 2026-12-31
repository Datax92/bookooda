import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Navbar } from './Components/Navbar'
import Footer from './Components/Footer'
import Home from './Pages/Home'
import About from './Pages/About'
import Contact from './Pages/Contact'
import Support from './Pages/Support'
import Search from './Pages/Search'
import BookAgent from './Pages/BookAgent'
import AgentPublicProfile from './Pages/AgentPublicProfile'
import AuthPage from './Auth/AuthPage'
import ScrollToTop from './Components/ScrollToTop'

// Dashboard imports
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import DashboardLayout from './Components/layout/DashboardLayout'
import ProtectedRoute from './Components/layout/ProtectedRoute'

// Auth / Verification
import VerificationPage from './Pages/auth/VerificationPage'
import HotelOnboardingPage from './Auth/forms/hotel/HotelOnboardingPage'
import TravelOnboardingPage from './Auth/forms/travel/TravelOnboardingPage'
import CarRentalOnboardingPage from './Auth/forms/car_rental/CarRentalOnboardingPage'
import AgentOnboardingPage from './Auth/forms/individual_agent/AgentOnboardingPage'
import CustomerOnboardingPage from './Auth/forms/customer/CustomerOnboardingPage'
import GuideOnboardingPage from './Auth/forms/guide/GuideOnboardingPage'
import { useLocation } from 'react-router-dom'

// Onboarding pages are now mapped to unique, dedicated routes directly

// User pages
import UserDashboard from './Pages/user/UserDashboard'
import MyBookings from './Pages/user/MyBookings'
import BookedAgent from './Pages/user/BookedAgent'
import VisaApplications from './Pages/user/VisaApplications'
import SavedAgents from './Pages/user/SavedAgents'
import PaymentHistory from './Pages/user/PaymentHistory'
import Notifications from './Pages/user/Notifications'
import ProfileSettings from './Pages/user/ProfileSettings'

// Agent / Provider pages
import AgentDashboard from './Pages/agent/AgentDashboard'
import IndividualAgentDashboard from './Pages/agent/IndividualAgentDashboard'
import IncomingRequests from './Pages/agent/IncomingRequests'
import ActiveClients from './Pages/agent/ActiveClients'
import CompletedCases from './Pages/agent/CompletedCases'
import Earnings from './Pages/agent/Earnings'
import ReviewsRatings from './Pages/agent/ReviewsRatings'
import AgentProfile from './Pages/agent/AgentProfile'
import AddPackagePage from './Pages/agent/AddPackagePage'
import CarRentalDashboard from './Pages/agent/car_rental/CarRentalDashboard'
import AgentCustomerChat from './Pages/agent/AgentCustomerChat'

// Admin pages
import AdminDashboard from './Pages/admin/AdminDashboard'
import AdminVerificationReview from './Pages/admin/AdminVerificationReview'
import AdminVerifications from './Pages/admin/AdminVerifications'
import AdminUsers from './Pages/admin/AdminUsers'
import AdminCategoryPage from './Pages/admin/AdminCategoryPage'
import AdminSettings from './Pages/admin/AdminSettings'
import AdminFraudAlerts from './Pages/admin/AdminFraudAlerts'

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* ── Public Routes (with Navbar/Footer) ── */}
          <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
          <Route path="/about" element={<><Navbar /><About /><Footer /></>} />
          <Route path="/contact" element={<><Navbar /><Contact /><Footer /></>} />
          <Route path="/support" element={<><Navbar /><Support /><Footer /></>} />
          <Route path="/search" element={<><Navbar /><Search /><Footer /></>} />
          <Route path="/agent/:agentId" element={<><Navbar /><AgentPublicProfile /><Footer /></>} />
          <Route path="/book/:agentId" element={<><Navbar /><BookAgent /><Footer /></>} />
          <Route path="/auth" element={<><Navbar /><AuthPage /><Footer /></>} />

          {/* ── Hotel, Agent & Car Onboarding (standalone full-page) ── */}
          <Route path="/onboarding/hotel" element={<HotelOnboardingPage />} />
          <Route path="/onboarding/car"   element={<CarRentalOnboardingPage />} />
          <Route path="/onboarding/agency" element={<TravelOnboardingPage />} />
          <Route path="/onboarding/agent" element={<AgentOnboardingPage />} />
          <Route path="/onboarding/customer" element={<CustomerOnboardingPage />} />
          <Route path="/onboarding/guide" element={<GuideOnboardingPage />} />

          {/* ── Verification Page (standalone, no dashboard layout) ── */}
          <Route path="/verification" element={<VerificationPage />} />

          {/* ── User Dashboard (user + customer) ── */}
          <Route
            path="/dashboard/user"
            element={
              <ProtectedRoute allowedRoles={['user', 'customer']} requireVerification={false}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboard />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="bookings/:bookingId/agent" element={<BookedAgent />} />
            <Route path="visa" element={<VisaApplications />} />
            <Route path="agents" element={<SavedAgents />} />
            <Route path="chat" element={<AgentCustomerChat />} />
            <Route path="payments" element={<PaymentHistory />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<ProfileSettings />} />
          </Route>

          {/* ── Agent / Provider Dashboard ── */}
          <Route
            path="/dashboard/agent"
            element={
              <ProtectedRoute allowedRoles={['travel_agency', 'hotel_provider', 'car_rental', 'trip_provider', 'umrah_provider', 'individual_guide']} requireVerification={true}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AgentDashboard />} />
            <Route path="requests" element={<IncomingRequests />} />
            <Route path="clients" element={<ActiveClients />} />
            <Route path="completed" element={<CompletedCases />} />
            <Route path="earnings" element={<Earnings />} />
            <Route path="reviews" element={<ReviewsRatings />} />
            <Route path="chat" element={<AgentCustomerChat />} />
            <Route path="profile" element={<AgentProfile />} />
            <Route path="add-package" element={<AddPackagePage />} />
          </Route>

          {/* ── Individual Agent Dashboard ── */}
          <Route
            path="/dashboard/individualagent"
            element={
              <ProtectedRoute allowedRoles={['individual_agent', 'agent']} requireVerification={false}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<IndividualAgentDashboard />} />
            <Route path="requests" element={<IncomingRequests />} />
            <Route path="clients" element={<ActiveClients />} />
            <Route path="completed" element={<CompletedCases />} />
            <Route path="earnings" element={<Earnings />} />
            <Route path="reviews" element={<ReviewsRatings />} />
            <Route path="chat" element={<AgentCustomerChat />} />
            <Route path="profile" element={<AgentProfile />} />
            <Route path="add-package" element={<AddPackagePage />} />
          </Route>

          {/* ── Car Rental Dashboard ── */}
          <Route
            path="/car-rental/dashboard"
            element={
              <ProtectedRoute allowedRoles={['car_rental']} requireVerification={false}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CarRentalDashboard defaultTab="overview" />} />
            <Route path="fleet" element={<CarRentalDashboard defaultTab="fleet" />} />
            <Route path="add-car" element={<CarRentalDashboard defaultTab="add-car" />} />
            <Route path="bookings" element={<CarRentalDashboard defaultTab="bookings" />} />
            <Route path="unavailable" element={<CarRentalDashboard defaultTab="unavailable" />} />
            <Route path="analytics" element={<CarRentalDashboard defaultTab="analytics" />} />
            <Route path="verification" element={<CarRentalDashboard defaultTab="verification" />} />
            <Route path="earnings" element={<CarRentalDashboard defaultTab="earnings" />} />
            <Route path="messages" element={<CarRentalDashboard defaultTab="messages" />} />
            <Route path="profile" element={<CarRentalDashboard defaultTab="profile" />} />
          </Route>
          {/* ── Admin Dashboard ── */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']} requireVerification={false}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="verifications" element={<AdminVerifications />} />
            <Route path="review/:id" element={<AdminVerificationReview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="fraud" element={<AdminFraudAlerts />} />
            <Route path="category/:category" element={<AdminCategoryPage />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </Router>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App;