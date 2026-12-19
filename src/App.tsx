import { Suspense, lazy } from "react";
import Home from "./pages/Home";
import {
    createBrowserRouter,
    RouterProvider,
} from "react-router-dom";

import Layout from "./pages/Layout";
const LazyVoorbeeld = lazy(() => import("./pages/LazyVoorbeeld"));

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "/lazy",
                element: <LazyVoorbeeld />
            }
        ]
    }
]);
function App() {


  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default App
