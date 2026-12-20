import { Suspense, lazy } from "react";
import Home from "./pages/Home";
import {
    createBrowserRouter,
    RouterProvider,
} from "react-router-dom";

import Layout from "./pages/Layout";
const RegistratiePagina = lazy(() => import("./pages/Auth/Registreer"));

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "/registreer",
                element: <RegistratiePagina />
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
