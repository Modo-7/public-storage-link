
import { Link, useLocation } from "wouter";
import { Search, LogIn, LogOut, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

declare global {
  interface Window {
    netlifyIdentity: any;
  }
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<any>(null);

  // Sync search input with URL if on home page
  useEffect(() => {
    if (location === "/") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      if (q) setSearch(q);
    } else {
      setSearch("");
    }
  }, [location]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    
    // Only update URL and filter if we are on the home page
    // If not on home page, user needs to press enter to go to home with search
    if (location === "/") {
      const params = new URLSearchParams(window.location.search);
      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      // Update URL without reloading
      window.history.replaceState(null, "", `/?${params.toString()}`);
      // Dispatch a custom event so the Home component knows to re-filter
      window.dispatchEvent(new Event("search-change"));
    }
  };

  const handleSearchSubmit = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && location !== "/") {
      // Redirect to home with search query
      setLocation(`/?q=${encodeURIComponent(search)}`);
    }
  };
      window.netlifyIdentity.on("init", (user: any) => {
        setUser(user);
      });
      window.netlifyIdentity.on("login", (user: any) => {
        setUser(user);
        window.netlifyIdentity.close();
      });
      window.netlifyIdentity.on("logout", () => {
        setUser(null);
        setLocation("/");
      });
      window.netlifyIdentity.init();
    }
  }, [setLocation]);

  const handleLogin = () => {
    if (window.netlifyIdentity) {
      window.netlifyIdentity.open();
    }
  };

  const handleLogout = () => {
    if (window.netlifyIdentity) {
      window.netlifyIdentity.logout();
    }
  };

  const isAdmin = user?.email === "modo7alaa@gmail.com";

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      // Basic search implementation
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-50 w-full bg-[#434343] rounded-b-[20px] shadow-lg">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/">
            <a className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <h1 className="text-2xl font-heading font-bold text-white">ModoTIPS</h1>
            </a>
          </Link>
          
          <div className="flex-1" />

          <div className="relative w-[180px] hidden sm:block">
            <Input 
              type="search" 
              placeholder="Search TIPS" 
              className="bg-[#242424] border-none rounded-full h-8 pl-9 text-sm text-white placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-primary"
              value={search}
              onChange={handleSearchChange}
              onKeyDown={handleSearchSubmit}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link href="/admin">
                  <Button variant="destructive" size="sm" className="rounded-full bg-primary hover:bg-red-600 text-white font-medium px-4 h-8 hidden md:flex">
                    Admin Panel
                  </Button>
                </Link>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.user_metadata?.full_name} />
                      <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.user_metadata?.full_name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild className="md:hidden">
                       <Link href="/admin">Admin Panel</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button 
              onClick={handleLogin}
              variant="default" 
              size="sm" 
              className="rounded-full bg-primary hover:bg-red-600 text-white font-medium px-6 h-8"
            >
              Login
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
