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
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-sky-950 dark:via-amber-950 dark:to-green-950">
      {/* Header */}
      <header className="border-b border-amber-200/50 dark:border-amber-800/50 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-green-400 via-teal-400 to-blue-400 flex items-center justify-center shadow-md">
                <Palette className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 via-teal-600 to-blue-600 dark:from-green-400 dark:via-teal-400 dark:to-blue-400 bg-clip-text text-transparent">
                  Pattern Island
                </h1>
                <p className="text-sm text-amber-700 dark:text-amber-400">Share your cozy creations</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 shadow-md">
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
        {/* Background Island Image */}
        <div className="absolute inset-0 opacity-30 dark:opacity-20">
          <img
            src="/island-hero.jpeg"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-sky-100/60 to-amber-50/80 dark:from-transparent dark:via-sky-950/60 dark:to-amber-950/80"></div>

        <div className="container mx-auto px-4 py-20 md:py-28 relative">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-block">
              <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 md:p-12 border-4 border-amber-200/50 dark:border-amber-800/50">
                <h2 className="text-4xl md:text-6xl font-bold mb-4">
                  <span className="bg-gradient-to-r from-green-600 via-teal-600 to-blue-600 dark:from-green-400 dark:via-teal-400 dark:to-blue-400 bg-clip-text text-transparent">
                    Welcome to<br />Pattern Island!
                  </span>{' '}
                  <span className="inline-block">🏝️</span>
                </h2>
                <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
                  Share your cozy custom patterns with friends around the world. Upload your designs, discover new creations, and bring your island to life! ✨
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
              <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="min-w-[220px] bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 shadow-lg text-lg h-14">
                    <UploadIcon className="h-5 w-5 mr-2" />
                    Share Your Pattern
                  </Button>
                </DialogTrigger>
              </Dialog>

              <Button size="lg" variant="outline" className="min-w-[220px] border-2 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950 shadow-lg text-lg h-14" asChild>
                <a href="#browse">
                  <Palette className="h-5 w-5 mr-2" />
                  Browse Gallery
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section id="browse" className="container mx-auto px-4 py-8">
        <Card className="border-2 border-amber-200/50 dark:border-amber-800/50 shadow-md bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    placeholder="Search by tag..."
                    value={searchTag}
                    onChange={(e) => setSearchTag(e.target.value)}
                    className="pl-10 border-amber-200 dark:border-amber-800 focus-visible:ring-teal-500"
                  />
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <Select value={gameFilter} onValueChange={(value: 'all' | 'acnl' | 'acnh') => setGameFilter(value)}>
                <SelectTrigger className="w-full sm:w-[200px] border-amber-200 dark:border-amber-800">
                  <SelectValue placeholder="Filter by game" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🌴 All Games</SelectItem>
                  <SelectItem value="acnl">🍃 New Leaf</SelectItem>
                  <SelectItem value="acnh">🏝️ New Horizons</SelectItem>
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
          <Card className="border-dashed border-2 border-amber-200 dark:border-amber-800 bg-white/60 dark:bg-gray-950/60">
            <CardContent className="py-16 px-8 text-center">
              <div className="max-w-md mx-auto space-y-6">
                <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-teal-100 dark:from-green-900 dark:to-teal-900 flex items-center justify-center border-4 border-amber-200 dark:border-amber-800">
                  <Palette className="h-10 w-10 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-2 text-green-700 dark:text-green-400">No patterns found! 🌸</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    {searchTag || gameFilter !== 'all'
                      ? 'Try adjusting your filters or check back later for new designs!'
                      : 'Be the first villager to share a cozy pattern!'}
                  </p>
                </div>
                {!searchTag && gameFilter === 'all' && (
                  <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 shadow-md">
                        <UploadIcon className="h-4 w-4 mr-2" />
                        Share Your Pattern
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
      <footer className="border-t border-amber-200/50 dark:border-amber-800/50 bg-gradient-to-b from-white/90 to-amber-50/90 dark:from-gray-950/90 dark:to-amber-950/90 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="space-y-3">
            <p className="text-amber-800 dark:text-amber-300 font-medium">
              🌴 Made with love for the Animal Crossing community 💚
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Powered by Nostr • <a href="https://shakespeare.diy" className="text-teal-600 dark:text-teal-400 hover:underline">Vibed with Shakespeare</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
