
import { useEffect, useState } from "react";
import { Layout } from "@/components/layout";
import { TipCard } from "@/components/tip-card";
import { supabase, Tip } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

export default function Home() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTips();
    
    // Initial search from URL
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("q") || "");

    // Listen for search updates from Layout
    const handleSearchUpdate = () => {
      const params = new URLSearchParams(window.location.search);
      setSearch(params.get("q") || "");
    };

    window.addEventListener("search-change", handleSearchUpdate);
    return () => window.removeEventListener("search-change", handleSearchUpdate);
  }, []);

  async function fetchTips() {
    try {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTips(data || []);
    } catch (error) {
      console.error('Error fetching tips:', error);
      // Mock data fallback if Supabase fails or is empty for demo
      if (tips.length === 0) {
        setTips([
          {
            id: 1,
            created_at: new Date().toISOString(),
            title: "Welcome to ModoTIPS",
            slug: "welcome-tip",
            description: "This is a sample tip to show how the interface looks.",
            iframe: "https://www.youtube.com/embed/dQw4w9WgXcQ",
            download_url: "#",
            image_url: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1000&auto=format&fit=crop"
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  }

  const filteredTips = tips.filter(tip => 
    tip.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="mb-8 flex justify-center sm:hidden">
         <Input 
            type="search" 
            placeholder="Search TIPS..." 
            className="bg-[#242424] border-none rounded-full h-10 w-full max-w-md text-white"
            value={search}
            onChange={(e) => {
               setSearch(e.target.value);
               const params = new URLSearchParams(window.location.search);
               if (e.target.value) params.set("q", e.target.value);
               else params.delete("q");
               window.history.replaceState(null, "", `/?${params.toString()}`);
            }}
          />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[300px] w-full rounded-xl bg-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 justify-items-center">
          {filteredTips.map((tip) => (
            <TipCard key={tip.id} tip={tip} />
          ))}
          {filteredTips.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-500">
              No tips found matching your search.
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
