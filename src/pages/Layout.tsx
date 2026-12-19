
import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

const Layout = () => {
  return (
    <>
      <div className="flex h-screen w-full flex-col">
        <Header />
        <div className="mx-auto flex w-full min-h-0 flex-1 max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
          <div className="flex w-full min-h-0 flex-1 flex-col px-4 sm:px-6 lg:px-8">
            <main className="flex flex-1 flex-col py-4">
              <Outlet />
            </main>
          </div>
        </div>
        <Footer/>
      </div>
    </>
  )
}

export default Layout