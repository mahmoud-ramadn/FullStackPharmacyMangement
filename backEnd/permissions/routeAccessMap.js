// permissions/routeAccessMap.js
import { PERMISSIONS } from "../constants/permissions.js";
export const ROUTE_PERMISSIONS = {
  // Dashboard home
  "/": [PERMISSIONS.VIEW_DASHBOARD],

  // Store routes
  "/store": [PERMISSIONS.VIEW_STORE],
  "/store/create": [PERMISSIONS.CREATE_STORE],
  "/store/:id/update": [PERMISSIONS.UPDATE_STORE],

  // Categories routes
  "/categories": [PERMISSIONS.VIEW_CATEGORY],
  "/categories/create": [PERMISSIONS.CREATE_CATEGORY],
  "/categories/:id/update": [PERMISSIONS.UPDATE_CATEGORY],

  // Supplier routes
  "/supplier": [PERMISSIONS.VIEW_SUPPLIER],
  "/supplier/create": [PERMISSIONS.CREATE_SUPPLIER],
  "/supplier/:id/update": [PERMISSIONS.UPDATE_SUPPLIER],

  // Sales routes
  "/sales": [PERMISSIONS.VIEW_SALE],
  "/sales/create": [PERMISSIONS.CREATE_SALE],
  "/sales/:id/update": [PERMISSIONS.UPDATE_SALE],

  // Profile
  "/profile": [PERMISSIONS.VIEW_PROFILE],

  // Purchase routes
  "/purchase": [PERMISSIONS.VIEW_PURCHASE],
  "/purchase/create": [PERMISSIONS.CREATE_PURCHASE],
  "/purchase/:id/update": [PERMISSIONS.UPDATE_PURCHASE],
  "/purchase/:id/delete": [PERMISSIONS.DELETE_PURCHASE],
  
};

