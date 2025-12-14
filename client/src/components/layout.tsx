
import { Link, useLocation } from "wouter";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      // Basic search implementation - could pass query params
      // For now just console log or simple filter if on home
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
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearch}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          <Link href="/admin">
            <Button variant="destructive" size="sm" className="rounded-full bg-primary hover:bg-red-600 text-white font-medium px-4 h-8">
              Admin
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
