export default function getPermissions(user) {
  const active = Boolean(user && user.is_active);
  const admin = Boolean(active && user.is_superuser);
  let role = "";

  if (active && user.role && user.role.is_active) {
    role = user.role.code;
  }

  const cashier = role === "cashier";
  const cashierManager = role === "cashier_manager";
  const inventory = role === "inventory_employee";
  const inventoryManager = role === "inventory_manager";

  const sales = Boolean(
    active &&
    user.pos_enabled &&
    (admin || cashier || cashierManager)
  );

  return {
    canViewCatalog: active,
    canUseSales: sales,
    canArchiveOrders: sales && (admin || cashierManager),
    canManageCompanies: admin,
    canManageSettings: admin,
    canViewEmployees: admin || cashierManager || inventoryManager,
    canEditEmployees: admin,
    canManageCatalog: admin || inventoryManager,
    canReceiveStock: admin || inventoryManager || inventory,
    canViewInventory: admin || inventoryManager,
  };
}