<div align="center">
  <img src="public/mainlogo.png" alt="Bookooda Logo" width="200"/>
  
  # 🌍 Bookooda
  
  ### Your Gateway to Seamless Travel Experiences with US.
  
  [![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-7.2.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)
  
  [Live Demo](#) • [Documentation](#features) • [Report Bug](#support) • [Request Feature](#support)
  
</div>

----

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [User Roles & Dashboards](#-user-roles--dashboards)
- [Onboarding Flows](#-onboarding-flows)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [Support](#-support)
- [License](#-license)

---

## 🌟 Overview

**Bookooda** is a comprehensive travel and tourism platform that connects travelers with service providers including hotels, travel agencies, car rentals, tour guides, and more. Built with modern web technologies, Bookooda offers a seamless experience for both customers seeking travel services and providers managing their offerings.

### 🎯 Mission

To revolutionize the travel industry by creating a unified platform where travelers can discover, book, and manage all their travel needs while empowering service providers with powerful tools to grow their business.

---

## ✨ Key Features

### 🧳 For Travelers

- **🔍 Smart Search** - Advanced search and filtering for hotels, tours, car rentals, and guides
- **📅 Easy Booking** - Streamlined booking process with real-time availability
- **💳 Secure Payments** - Multiple payment options with transaction history
- **⭐ Reviews & Ratings** - Authentic reviews from verified travelers
- **📱 Responsive Design** - Seamless experience across all devices
- **🔔 Notifications** - Real-time updates on bookings and offers
- **🛂 Visa Applications** - Integrated visa application tracking
- **💾 Saved Agents** - Bookmark favorite service providers

### 🏢 For Service Providers

- **📊 Comprehensive Dashboard** - Real-time analytics and insights
- **📦 Package Management** - Create and manage travel packages
- **👥 Client Management** - Track active and completed bookings
- **💰 Earnings Tracking** - Detailed financial reports and analytics
- **⭐ Review Management** - Monitor and respond to customer feedback
- **📈 Performance Metrics** - Track conversion rates and engagement
- **🔔 Request Notifications** - Instant alerts for new booking requests
- **✅ Verification System** - Secure onboarding with document verification

### 👨‍💼 For Administrators

- **🎛️ Admin Control Panel** - Complete platform management
- **✅ Verification Management** - Review and approve provider applications
- **👥 User Management** - Manage all platform users
- **📊 Analytics Dashboard** - Platform-wide statistics and insights
- **🏷️ Category Management** - Organize and manage service categories
- **⚙️ System Settings** - Configure platform parameters

---

## 🛠️ Tech Stack

### Frontend Framework
- **React 18.3.1** - Modern UI library with hooks
- **React Router DOM 7.1.3** - Client-side routing
- **Vite 7.2.4** - Lightning-fast build tool

### Styling & UI
- **TailwindCSS 4.0.0** - Utility-first CSS framework
- **Framer Motion 12.34.1** - Smooth animations
- **Lucide React 0.575.0** - Beautiful icon library
- **React Icons 5.5.0** - Additional icon sets

### Maps & Visualization
- **Leaflet 1.9.4** - Interactive maps
- **React Leaflet 4.2.1** - React wrapper for Leaflet
- **Recharts 3.7.0** - Data visualization charts

### Development Tools
- **ESLint 9.39.1** - Code quality and consistency
- **React Helmet Async 2.0.5** - SEO optimization

---

## 📁 Project Structure

```
Bookooda/
├── 📂 public/                    # Static assets
│   ├── mainlogo.png
│   └── vite.svg
│
├── 📂 src/
│   ├── 📂 api/                   # API integration
│   │   └── agentApi.js
│   │
│   ├── 📂 Auth/                  # Authentication & Onboarding
│   │   ├── AuthPage.jsx
│   │   ├── 📂 Admin/             # Admin login
│   │   ├── 📂 Agent/             # Agent auth
│   │   ├── 📂 components/        # Reusable form components
│   │   └── 📂 forms/             # Multi-step onboarding flows
│   │       ├── 📂 car_rental/    # Car rental onboarding (7 steps)
│   │       ├── 📂 customer/      # Customer onboarding (4 steps)
│   │       ├── 📂 guide/         # Tour guide onboarding
│   │       ├── 📂 hotel/         # Hotel onboarding (14 steps)
│   │       ├── 📂 travel/        # Travel agency onboarding
│   │       └── 📂 individual_agent/ # Individual agent onboarding
│   │
│   ├── 📂 Components/            # Reusable UI components
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ScrollToTop.jsx
│   │   └── 📂 layout/            # Dashboard layouts
│   │       ├── DashboardLayout.jsx
│   │       └── ProtectedRoute.jsx
│   │
│   ├── 📂 Pages/                 # Main application pages
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Contact.jsx
│   │   ├── Search.jsx
│   │   ├── Support.jsx
│   │   ├── 📂 user/              # Customer dashboard pages
│   │   ├── 📂 agent/             # Provider dashboard pages
│   │   ├── 📂 admin/             # Admin dashboard pages
│   │   └── 📂 auth/              # Auth-related pages
│   │
│   ├── 📂 context/               # React Context providers
│   │   └── AuthContext.jsx
│   │
│   ├── 📂 assets/                # Images and media
│   ├── App.jsx                   # Main app component
│   ├── App.css                   # Global styles
│   └── main.jsx                  # App entry point
│
├── 📄 index.html                 # HTML template
├── 📄 package.json               # Dependencies
├── 📄 vite.config.js             # Vite configuration
├── 📄 tailwind.config.js         # Tailwind configuration
├── 📄 eslint.config.js           # ESLint rules
├── 📄 DEPLOYMENT.md              # Deployment guide
└── 📄 README.md                  # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/bookooda.git
   cd bookooda
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   ```
   Navigate to http://localhost:5173
   ```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build production-ready bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint for code quality checks |

---

## 👥 User Roles & Dashboards

### 🧑‍💼 Customer Dashboard
**Role:** `user`, `customer`

**Features:**
- 📊 Personal dashboard with booking overview
- 📅 My Bookings - View and manage all bookings
- 🛂 Visa Applications - Track visa application status
- ⭐ Saved Agents - Quick access to favorite providers
- 💳 Payment History - Complete transaction records
- 🔔 Notifications - Real-time updates
- ⚙️ Profile Settings - Manage account details

**Route:** `/dashboard/user`

---

### 🏢 Provider Dashboard
**Roles:** `travel_agency`, `individual_agent`, `hotel_provider`, `car_rental`, `trip_provider`, `umrah_provider`, `individual_guide`

**Features:**
- 📊 Analytics Dashboard - Revenue, bookings, and performance metrics
- 📥 Incoming Requests - New booking inquiries
- 👥 Active Clients - Current customer engagements
- ✅ Completed Cases - Historical bookings
- 💰 Earnings - Financial reports and payouts
- ⭐ Reviews & Ratings - Customer feedback management
- 👤 Profile Management - Update business information
- ➕ Add Package - Create new travel packages

**Route:** `/dashboard/agent`

**Verification Required:** ✅ Yes

---

### 👨‍💼 Admin Dashboard
**Role:** `admin`

**Features:**
- 📊 Platform Analytics - User statistics, revenue, growth metrics
- ✅ Verification Management - Review provider applications
- 👥 User Management - Manage all platform users
- 🏷️ Category Management - Organize service categories
- 📋 Detailed Review System - Approve/reject applications
- ⚙️ System Settings - Platform configuration

**Route:** `/dashboard/admin`

---

## 📝 Onboarding Flows

### 🏨 Hotel Provider Onboarding (14 Steps)
1. Account Details
2. Property Type Selection
3. Property Name & Facilities
4. Address & Location
5. Property Details & Room Types
6. Property Images
7. Photos Gallery
8. Pricing Structure
9. Availability Calendar
10. Verification Documents
11. Agreement & Terms

**Route:** `/onboarding/hotel`

---

### 🚗 Car Rental Onboarding (7 Steps + Add Car Flow)
1. Account Setup
2. Car Information
3. Car Documents
4. Driver Verification
5. Rental Services
6. Operating Locations
7. Add Cars (5-step sub-flow)
   - Basic Info
   - Specifications
   - Pricing
   - Features
   - Images
8. Verification Pending

**Route:** `/onboarding/car`

---

### ✈️ Travel Agency Onboarding
Multi-step process for travel agencies and tour operators

**Route:** `/onboarding/agent` (with `role: travel_tours`)

---

### 👤 Individual Agent Onboarding
Streamlined onboarding for independent travel agents

**Route:** `/onboarding/agent` (with `role: individual_agent`)

---

### 🧑‍🤝‍🧑 Customer Onboarding (4 Steps)
1. Account Creation
2. Email Verification
3. Travel Interests Selection
4. Welcome Screen

**Route:** `/onboarding/customer`

---

### 🗺️ Tour Guide Onboarding
Specialized onboarding for individual tour guides

**Route:** `/onboarding/guide`

---

## 🎨 Design Highlights

### 🎭 Animations
- Smooth page transitions with Framer Motion
- Interactive hover effects
- Loading states and skeleton screens
- Micro-interactions for better UX

### 📱 Responsive Design
- Mobile-first approach
- Tablet and desktop optimizations
- Touch-friendly interfaces
- Adaptive layouts

### ♿ Accessibility
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

### 🎨 UI/UX Features
- Consistent design language
- Intuitive navigation
- Clear call-to-actions
- Visual feedback for user actions
- Error handling and validation

---

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy via Vercel Dashboard**
   - Visit [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel auto-detects Vite configuration
   - Click "Deploy"

3. **Or use Vercel CLI**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

### Deploy to Other Platforms

- **Netlify:** Drag & drop `dist` folder after `npm run build`
- **GitHub Pages:** Use `gh-pages` package
- **AWS S3:** Upload build files to S3 bucket
- **Firebase Hosting:** Use Firebase CLI

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)

---

## 🔐 Security Features

- ✅ Protected routes with role-based access control
- ✅ Verification system for service providers
- ✅ Secure authentication flow
- ✅ Document verification for providers
- ✅ Admin approval workflow
- ✅ Session management

---

## 🗺️ Roadmap

### Phase 1 (Current)
- [x] Core platform architecture
- [x] User authentication system
- [x] Multi-role dashboard system
- [x] Provider onboarding flows
- [x] Basic booking functionality

### Phase 2 (In Progress)
- [ ] Payment gateway integration
- [ ] Real-time chat system
- [ ] Advanced search filters
- [ ] Mobile app development
- [ ] Email notification system

### Phase 3 (Planned)
- [ ] AI-powered recommendations
- [ ] Multi-language support
- [ ] Currency conversion
- [ ] Social media integration
- [ ] Loyalty program
- [ ] Advanced analytics

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Coding Standards
- Follow ESLint configuration
- Write meaningful commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

---

## 📞 Support

Need help? We're here for you!

- 📧 **Email:** support@bookooda.com
- 🌐 **Website:** [www.bookooda.com](https://www.bookooda.com)
- 📱 **Support Page:** [/support](https://www.bookooda.com/support)
- 💬 **Contact Form:** [/contact](https://www.bookooda.com/contact)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **React Team** - For the amazing framework
- **Vite Team** - For the blazing-fast build tool
- **TailwindCSS** - For the utility-first CSS framework
- **Open Source Community** - For the incredible libraries and tools

---

## 📊 Project Stats

- **Total Components:** 100+
- **User Roles:** 8
- **Onboarding Flows:** 6
- **Dashboard Pages:** 20+
- **Lines of Code:** 10,000+

---

<div align="center">
  
  ### 🌟 Star us on GitHub — it motivates us a lot!
  
  Made with ❤️ by the Bookooda Team
  
  [⬆ Back to Top](#-bookooda)
  
</div>
