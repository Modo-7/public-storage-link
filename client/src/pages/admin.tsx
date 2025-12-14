
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { supabase, Tip } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Edit, Upload, Settings, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [showAuthError, setShowAuthError] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [iframe, setIframe] = useState("");
  const [download, setDownload] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const ADMIN_EMAIL = "modo7alaa@gmail.com";

  useEffect(() => {
    // Check Netlify Identity
    if (window.netlifyIdentity) {
      const user = window.netlifyIdentity.currentUser();
      
      if (!user) {
        // Not logged in at all
        setCheckingAuth(false);
        setShowAuthError(true);
      } else if (user.email !== ADMIN_EMAIL) {
        // Logged in but not admin
        setCheckingAuth(false);
        setShowAuthError(true);
      } else {
        // Is Admin
        setIsAdmin(true);
        setCheckingAuth(false);
        fetchTips();
      }
    } else {
       // Fallback/Safety if script didn't load (dev mode)
       setCheckingAuth(false);
       setShowAuthError(true);
    }
  }, []);

  const handleAuthErrorClose = () => {
    setShowAuthError(false);
    setLocation("/");
  };

  async function fetchTips() {
    const { data } = await supabase.from('tips').select('*').order('created_at', { ascending: false });
    if (data) setTips(data);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `public/${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('movies')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('movies').getPublicUrl(filePath);
      setImageUrl(data.publicUrl);
      toast({ title: "Image uploaded successfully!" });
    } catch (error: any) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    try {
      const { error } = await supabase
        .from('tips')
        .insert([{ 
          title, 
          slug, 
          iframe, 
          download_url: download, 
          description,
          image_url: imageUrl 
        }]);

      if (error) throw error;

      toast({ title: "Tip added successfully!" });
      // Reset form
      setTitle("");
      setIframe("");
      setDownload("");
      setDescription("");
      setImageUrl("");
      fetchTips();
    } catch (error: any) {
      toast({ title: "Error adding tip", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this tip?")) return;
    
    try {
      const { error } = await supabase.from('tips').delete().eq('id', id);
      if (error) throw error;
      setTips(tips.filter(t => t.id !== id));
      toast({ title: "Tip deleted" });
    } catch (error: any) {
      toast({ title: "Error deleting", description: error.message, variant: "destructive" });
    }
  }

  if (checkingAuth) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin text-primary text-4xl">⏳</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <AlertDialog open={showAuthError} onOpenChange={setShowAuthError}>
        <AlertDialogContent className="bg-[#1a1a1a] border-primary border text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-500">
               <ShieldAlert className="h-6 w-6" /> Access Denied
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              You are not authorized to view this page. This area is restricted to administrators only.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleAuthErrorClose} className="bg-primary hover:bg-red-600 text-white">
              Return Home
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isAdmin && (
        <>
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-heading font-bold text-primary">Admin Dashboard</h1>
          </div>

          <Tabs defaultValue="add" className="space-y-6">
            <TabsList className="bg-[#242424] border-none">
              <TabsTrigger value="add">Add New Tip</TabsTrigger>
              <TabsTrigger value="manage">Manage Tips</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="add">
              <Card className="bg-[#1a1a1a] border-white/10">
                <CardHeader>
                  <CardTitle>Add New Tip</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Title</label>
                        <Input 
                          value={title} onChange={e => setTitle(e.target.value)} 
                          placeholder="Tip Title" 
                          className="bg-[#242424] border-none"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Download URL</label>
                        <Input 
                          value={download} onChange={e => setDownload(e.target.value)} 
                          placeholder="https://..." 
                          className="bg-[#242424] border-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Description</label>
                      <Textarea 
                        value={description} onChange={e => setDescription(e.target.value)} 
                        placeholder="Describe the tip..." 
                        className="bg-[#242424] border-none min-h-[100px]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Iframe/Video URL</label>
                        <Input 
                          value={iframe} onChange={e => setIframe(e.target.value)} 
                          placeholder="https://youtube.com/embed/..." 
                          className="bg-[#242424] border-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Image Upload (Supabase Storage)</label>
                        <div className="flex gap-2">
                          <Input 
                            type="file" 
                            onChange={handleFileUpload}
                            className="bg-[#242424] border-none cursor-pointer"
                            accept="image/*"
                            disabled={uploading}
                          />
                          {uploading && <span className="animate-spin">⏳</span>}
                        </div>
                        {imageUrl && (
                          <p className="text-xs text-green-400 truncate">Uploaded: {imageUrl}</p>
                        )}
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-primary hover:bg-red-600" disabled={loading || uploading}>
                      {loading ? "Adding..." : "Add Tip"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manage">
              <div className="grid gap-4">
                {tips.map((tip) => (
                  <Card key={tip.id} className="bg-[#1a1a1a] border-white/10 flex flex-row items-center p-4">
                    <div className="h-16 w-24 bg-black rounded overflow-hidden mr-4 flex-shrink-0">
                      {tip.image_url ? (
                        <img src={tip.image_url} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs text-gray-600">No Img</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 mr-4">
                      <h3 className="font-bold text-white truncate">{tip.title}</h3>
                      <p className="text-xs text-gray-400 truncate">{tip.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" variant="ghost" className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        onClick={() => handleDelete(tip.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
                {tips.length === 0 && <p className="text-center text-gray-500">No tips found.</p>}
              </div>
            </TabsContent>

            <TabsContent value="settings">
              <Card className="bg-[#1a1a1a] border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" /> General Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-[#242424] rounded-lg">
                       <span>Admin Email</span>
                       <span className="text-gray-400">{ADMIN_EMAIL}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-[#242424] rounded-lg">
                       <span>Identity Provider</span>
                       <span className="text-gray-400">Netlify Identity</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </Layout>
  );
}
