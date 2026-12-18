import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastContainer } from './components/ui/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AdminArtisansPage } from './pages/admin/AdminArtisansPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { ArtisanProfilePage } from './pages/ArtisanProfilePage';
import { ArtisansDirectoryPage } from './pages/ArtisansDirectoryPage';
import { StudioCraftPassportsPage } from './pages/artisan/StudioCraftPassportsPage';
import { StudioCustomOrdersPage } from './pages/artisan/StudioCustomOrdersPage';
import { StudioEnquiriesPage } from './pages/artisan/StudioEnquiriesPage';
import { StudioOverviewPage } from './pages/artisan/StudioOverviewPage';
import { StudioProductFormPage } from './pages/artisan/StudioProductFormPage';
import { StudioProductsPage } from './pages/artisan/StudioProductsPage';
import { StudioProfilePage } from './pages/artisan/StudioProfilePage';
import { StudioSettingsPage } from './pages/artisan/StudioSettingsPage';
import { CraftPassportPage } from './pages/CraftPassportPage';
import { CreateAccountPage } from './pages/CreateAccountPage';
import { CustomOrdersInfoPage } from './pages/CustomOrdersInfoPage';
import { MyCustomOrdersPage } from './pages/customer/MyCustomOrdersPage';
import { MyEnquiriesPage } from './pages/customer/MyEnquiriesPage';
import { MyFavouritesPage } from './pages/customer/MyFavouritesPage';
import { MyProfilePage } from './pages/customer/MyProfilePage';
import { MyRootsOverviewPage } from './pages/customer/MyRootsOverviewPage';
import { ExploreCraftsPage } from './pages/ExploreCraftsPage';
import { HelpContactPage } from './pages/HelpContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage, PrivacyPolicyPage, TermsOfUsePage } from './pages/LegalPages';
import { OurStoryPage } from './pages/OurStoryPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { SignInPage } from './pages/SignInPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExploreCraftsPage />} />
      <Route path="/products/:slug" element={<ProductDetailsPage />} />
      <Route path="/products/:slug/craft-passport" element={<CraftPassportPage />} />
      <Route path="/artisans" element={<ArtisansDirectoryPage />} />
      <Route path="/artisans/:id" element={<ArtisanProfilePage />} />
      <Route path="/our-story" element={<OurStoryPage />} />
      <Route path="/custom-orders" element={<CustomOrdersInfoPage />} />
      <Route path="/help" element={<HelpContactPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsOfUsePage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/create-account" element={<CreateAccountPage />} />

      {/* Customer Account — My Roots */}
      <Route
        path="/my-roots"
        element={
          <ProtectedRoute>
            <MyRootsOverviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-roots/favourites"
        element={
          <ProtectedRoute>
            <MyFavouritesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-roots/enquiries"
        element={
          <ProtectedRoute>
            <MyEnquiriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-roots/custom-orders"
        element={
          <ProtectedRoute>
            <MyCustomOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-roots/profile"
        element={
          <ProtectedRoute>
            <MyProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Artisan Studio */}
      <Route
        path="/studio"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioOverviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/products"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioProductsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/products/new"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioProductFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/products/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioProductFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/enquiries"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioEnquiriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/custom-orders"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioCustomOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/craft-passports"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioCraftPassportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/profile"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/studio/settings"
        element={
          <ProtectedRoute allowedRoles={['artisan']}>
            <StudioSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Administrator Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminOverviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/artisans"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminArtisansPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProductsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminCategoriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
