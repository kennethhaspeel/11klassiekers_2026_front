import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
const Header = () => {
 return (
    <header className="sticky top-0 z-50 h-20 w-full self-stretch border-b bg-background shadow-sm">
      <nav
        aria-label="Hoofdnavigatie"
        className="flex h-full w-full items-center justify-between gap-4 px-4"
      >
        <div className="flex min-w-0 flex-1 items-center gap-6">
          <Link
            to="/"
            className="truncate font-semibold text-foreground no-underline hover:text-primary"
          >
            <img
              src="/favicon.svg"
              alt="Logo"
              className="inline-block h-18 w-18 mr-2"
            />
            Logo
          </Link>
          <Link
            to="/"
            className=" no-underline hover:text-primary"
          >
            Home Link
          </Link>
         
        </div>
        <div className="ml-auto flex shrink-0 items-center">
            <Button variant="ghost">
              Auth Action
            </Button>
          {/* {isAuthenticated ? (
            <Button variant="ghost" onClick={handleLogout}>
              <GetAvatar /> Log Uit
            </Button>
          ) : (
            <Button type="button" onClick={handleLogin}>
              Log in
            </Button>
          )} */}
        </div>
      </nav>
    </header>
  );
};

export default Header;