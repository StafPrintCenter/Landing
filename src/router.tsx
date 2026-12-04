import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { pageView } from "@/lib/pixel";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  let isInitialResolution = true;
  router.subscribe("onResolved", () => {
    if (isInitialResolution) {
      isInitialResolution = false;
      return;
    }

    pageView();
  });

  return router;
};
