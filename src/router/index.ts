import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '@/views/Dashboard.vue'
import LoginView from '@/views/LoginView.vue'
import CategoryView from '@/features/categories/CategoryView.vue'
import ProductView from '@/features/products/ProductView.vue'
import BrandView from '@/features/brands/BrandView.vue'
import ClientView from '@/features/clients/ClientView.vue'
import SupplierView from '@/features/suppliers/SupplierView.vue'
import UserView from '@/features/users/UserView.vue'
import RoleView from '@/features/roles/RoleView.vue'
import OrderView from '@/features/orders/OrderView.vue'
import CreateOrderView from '@/features/orders/CreateOrderView.vue'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    permission?: string
  }
}

const TOKEN_KEY = 'access_token'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login',      name: 'Login',     component: LoginView,    meta: { public: true } },
    { path: '/',           redirect: '/dashboard' },
    { path: '/dashboard',  name: 'Dashboard',  component: Dashboard },
    { path: '/categories', name: 'Categories', component: CategoryView, meta: { permission: 'CATEGORY_READ' } },
    { path: '/products',   name: 'Products',   component: ProductView,   meta: { permission: 'PRODUCT_READ' } },
    { path: '/brands',     name: 'Brands',     component: BrandView,     meta: { permission: 'BRAND_READ' } },
    { path: '/suppliers',  name: 'Suppliers',  component: SupplierView,  meta: { permission: 'SUPPLIER_READ' } },
    { path: '/clients',    name: 'Clients',    component: ClientView,    meta: { permission: 'CLIENT_READ' } },
    { path: '/users',          name: 'Users',        component: UserView,        meta: { permission: 'USER_READ' } },
    { path: '/roles',          name: 'Roles',        component: RoleView,        meta: { permission: 'ROLE_READ' } },
    { path: '/orders',         name: 'Orders',       component: OrderView,       meta: { permission: 'ORDER_READ' } },
    { path: '/orders/create',  name: 'OrderCreate',  component: CreateOrderView, meta: { permission: 'ORDER_CREATE' } },
  ],
})

router.beforeEach(async (to) => {
  const isAuthenticated = !!localStorage.getItem(TOKEN_KEY)

  if (!to.meta.public && !isAuthenticated) {
    return { name: 'Login' }
  }

  if (to.name === 'Login' && isAuthenticated) {
    return { name: 'Dashboard' }
  }

  if (isAuthenticated && to.meta.permission) {
    const authStore = useAuthStore()
    if (!authStore.profile) await authStore.fetchProfile()
    if (!authStore.can(to.meta.permission)) return { name: 'Dashboard' }
  }
})

export default router
