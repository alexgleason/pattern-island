import { useState } from 'react';
import { useHead } from '@unhead/react';
import { Palette, Upload as UploadIcon, Filter, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PatternCard } from '@/components/PatternCard';
import { UploadPattern } from '@/components/UploadPattern';
import { usePatterns } from '@/hooks/usePatterns';
import { LoginArea } from '@/components/auth/LoginArea';

export default function Index() {
  useHead({
    title: 'AC Pattern Share - Share Animal Crossing Patterns on Nostr',
    meta: [
      { name: 'description', content: 'Discover and share custom Animal Crossing patterns with the world through Nostr\'s decentralized network' },
      { property: 'og:title', content: 'AC Pattern Share' },
      { property: 'og:description', content: 'Share Animal Crossing patterns on Nostr' },
      { property: 'og:type', content: 'website' },
    ],
  });
  const [gameFilter, setGameFilter] = useState<'all' | 'acnl' | 'acnh'>('all');
  const [searchTag, setSearchTag] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  const { data: patterns, isLoading } = usePatterns({
    game: gameFilter === 'all' ? undefined : gameFilter,
    tags: searchTag ? [searchTag.toLowerCase()] : undefined,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-green-950 dark:via-blue-950 dark:to-purple-950">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                <Palette className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 dark:from-green-400 dark:to-blue-400 bg-clip-text text-transparent">
                  AC Pattern Share
                </h1>
                <p className="text-sm text-muted-foreground">Share Animal Crossing patterns on Nostr</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UploadIcon className="h-4 w-4 mr-2" />
                    Upload Pattern
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Upload Your Pattern</DialogTitle>
                    <DialogDescription>
                      Share your custom design with the Animal Crossing community
                    </DialogDescription>
                  </DialogHeader>
                  <UploadPattern />
                </DialogContent>
              </Dialog>

              <LoginArea className="max-w-60" />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 via-blue-400/20 to-purple-400/20 dark:from-green-600/20 dark:via-blue-600/20 dark:to-purple-600/20"></div>
        <div className="container mx-auto px-4 py-16 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-4xl md:text-6xl font-bold">
              <span className="bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 dark:from-green-400 dark:via-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                Share Your Creativity
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover and share custom Animal Crossing patterns with the world through Nostr's decentralized network
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="min-w-[200px]">
                    <UploadIcon className="h-5 w-5 mr-2" />
                    Upload Your Pattern
                  </Button>
                </DialogTrigger>
              </Dialog>

              <Button size="lg" variant="outline" className="min-w-[200px]" asChild>
                <a href="#browse">
                  <Palette className="h-5 w-5 mr-2" />
                  Browse Patterns
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section id="browse" className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    placeholder="Search by tag..."
                    value={searchTag}
                    onChange={(e) => setSearchTag(e.target.value)}
                    className="pl-10"
                  />
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <Select value={gameFilter} onValueChange={(value: 'all' | 'acnl' | 'acnh') => setGameFilter(value)}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Filter by game" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Games</SelectItem>
                  <SelectItem value="acnl">New Leaf</SelectItem>
                  <SelectItem value="acnh">New Horizons</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Patterns Grid */}
      <section className="container mx-auto px-4 pb-16">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i}>
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <Skeleton className="aspect-square w-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : patterns && patterns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {patterns.map((pattern) => (
              <PatternCard key={pattern.id} event={pattern} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Palette className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">No patterns found</h3>
                  <p className="text-muted-foreground">
                    {searchTag || gameFilter !== 'all'
                      ? 'Try adjusting your filters or check your relay connections'
                      : 'Be the first to share a pattern!'}
                  </p>
                </div>
                {!searchTag && gameFilter === 'all' && (
                  <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <UploadIcon className="h-4 w-4 mr-2" />
                        Upload Pattern
                      </Button>
                    </DialogTrigger>
                  </Dialog>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            Powered by Nostr • <a href="https://shakespeare.diy" className="hover:text-foreground underline">Vibed with Shakespeare</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
