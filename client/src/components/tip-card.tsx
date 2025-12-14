
import { Link } from "wouter";
import { Tip } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export function TipCard({ tip }: { tip: Tip }) {
  return (
    <Card className="bg-[#1a1a1a] border-none overflow-hidden hover:ring-1 hover:ring-primary transition-all duration-300 w-full max-w-[520px] mx-auto group">
      <Link href={`/tip/${tip.slug}`}>
        <a className="block cursor-pointer">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-xl text-center text-white group-hover:text-primary transition-colors font-heading">
              {tip.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2 space-y-4">
            {/* Show Image or Iframe Preview */}
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-white/10">
              {tip.image_url ? (
                <img 
                  src={tip.image_url} 
                  alt={tip.title} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                />
              ) : tip.iframe ? (
                 <iframe 
                   src={tip.iframe} 
                   className="w-full h-full pointer-events-none" 
                   tabIndex={-1}
                 />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No Preview
                </div>
              )}
              
              {/* Play Overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                <Play className="w-12 h-12 text-primary fill-primary" />
              </div>
            </div>
            
            {tip.description && (
              <p className="text-sm text-gray-400 line-clamp-2 text-center">
                {tip.description}
              </p>
            )}
          </CardContent>
        </a>
      </Link>
    </Card>
  );
}
