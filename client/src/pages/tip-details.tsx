
import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { Layout } from "@/components/layout";
import { supabase, Tip } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft, Share2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function TipDetails() {
  const [, params] = useRoute("/tip/:slug");
  const [tip, setTip] = useState<Tip | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params?.slug) {
      fetchTip(params.slug);
    }
  }, [params?.slug]);

  async function fetchTip(slug: string) {
    try {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      setTip(data);
    } catch (error) {
      console.error('Error fetching tip:', error);
      // Fallback for demo if not found in DB
      if (slug === "welcome-tip") {
         setTip({
            id: 1,
            created_at: new Date().toISOString(),
            title: "Welcome to ModoTIPS",
            slug: "welcome-tip",
            description: "This is a sample tip to show how the interface looks. It includes a video and download link.",
            iframe: "https://www.youtube.com/embed/dQw4w9WgXcQ",
            download_url: "#",
            image_url: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1000&auto=format&fit=crop"
          });
      }
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-2/3 bg-card" />
          <Skeleton className="h-[400px] w-full bg-card rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!tip) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <h1 className="text-3xl font-heading mb-4">Tip Not Found</h1>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Link href="/">
          <a className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tips
          </a>
        </Link>

        <article className="bg-[#1a1a1a] rounded-xl overflow-hidden p-6 md:p-8 space-y-6">
          <header className="space-y-4 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-white">{tip.title}</h1>
            {tip.description && (
              <p className="text-lg text-gray-300 leading-relaxed max-w-2xl">
                {tip.description}
              </p>
            )}
          </header>

          <div className="relative aspect-video w-full bg-black rounded-lg overflow-hidden border border-white/10 shadow-2xl">
            {tip.iframe ? (
              <iframe 
                src={tip.iframe} 
                className="w-full h-full border-none" 
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : tip.image_url ? (
               <img src={tip.image_url} alt={tip.title} className="w-full h-full object-contain" />
            ) : (
               <div className="flex items-center justify-center h-full text-muted-foreground">No Media Available</div>
            )}
          </div>

          <div className="flex flex-wrap gap-4 pt-4 border-t border-white/10">
            {tip.download_url && (
              <a href={tip.download_url} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-red-600 text-white font-bold text-lg px-8">
                  <Download className="mr-2 h-5 w-5" />
                  Download
                </Button>
              </a>
            )}
            
            <Button variant="outline" size="lg" className="flex-1 sm:flex-none border-white/20 hover:bg-white/10 text-white">
              <Share2 className="mr-2 h-5 w-5" />
              Share
            </Button>
          </div>
        </article>
      </div>
    </Layout>
  );
}
