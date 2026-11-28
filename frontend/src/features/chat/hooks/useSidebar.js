import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/** Mobile drawer state; closes itself on navigation.
 * @returns {{open: boolean, openSidebar: Function, closeSidebar: Function}} Drawer controls.
 * @throws {never} Does not throw.
 */
export function useSidebar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const openSidebar = useCallback(() => setOpen(true), []);
  const closeSidebar = useCallback(() => setOpen(false), []);
  return { open, openSidebar, closeSidebar };
}
