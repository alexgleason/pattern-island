import { useEffect, useRef, useState } from 'react';
import type { NostrEvent } from '@nostrify/nostrify';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, User, Home, Heart } from 'lucide-react';
import { useAuthor } from '@/hooks/useAuthor';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { genUserName } from '@/lib/genUserName';
import { base64ToPattern, parseACPattern, renderPattern, downloadPattern, type ACPattern } from '@/lib/acPatternUtils';
import { Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';

interface PatternCardProps {
  event: NostrEvent;
}

export function PatternCard({ event }: PatternCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pattern, setPattern] = useState<ACPattern | null>(null);
  const [error, setError] = useState<string | null>(null);

  const author = useAuthor(event.pubkey);
  const metadata = author.data?.metadata;

  // Extract tags
  const titleTag = event.tags.find(t => t[0] === 'title')?.[1] || 'Untitled Pattern';
  const creatorTag = event.tags.find(t => t[0] === 'creator')?.[1];
  const townTag = event.tags.find(t => t[0] === 'town')?.[1];

  // Get game type from t tags
  const tTags = event.tags.filter(t => t[0] === 't').map(t => t[1]);
  const gameTag = (tTags.find(tag => tag === 'acnl' || tag === 'acnh') || 'acnl') as 'acnl' | 'acnh';
  const hashTags = tTags.filter(tag => tag !== 'acnl' && tag !== 'acnh');

  // Parse and render pattern
  useEffect(() => {
    try {
      const bytes = base64ToPattern(event.content);
      const parsed = parseACPattern(bytes, gameTag);
      setPattern(parsed);

      // Render to canvas
      if (canvasRef.current) {
        renderPattern(canvasRef.current, parsed, 8);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse pattern');
    }
  }, [event.content, gameTag]);

  const handleDownload = () => {
    if (pattern) {
      downloadPattern(pattern);
    }
  };

  const displayName = metadata?.name || genUserName(event.pubkey);
  const profileImage = metadata?.picture;

  // Create naddr for this pattern
  const dTag = event.tags.find(t => t[0] === 'd')?.[1];
  const naddr = dTag ? nip19.naddrEncode({
    kind: 30587,
    pubkey: event.pubkey,
    identifier: dTag,
  }) : null;

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-amber-200/50 dark:border-amber-800/50 bg-white/90 dark:bg-gray-950/90">
      <CardHeader className="pb-3 bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg text-green-700 dark:text-green-400">
              {naddr ? (
                <Link to={`/${naddr}`} className="hover:underline">
                  {titleTag}
                </Link>
              ) : (
                titleTag
              )}
            </CardTitle>
            <CardDescription className="mt-1">
              <div className="flex items-center gap-2 text-sm">
                <Link to={`/${nip19.npubEncode(event.pubkey)}`} className="flex items-center gap-1.5 hover:underline">
                  <Avatar className="h-5 w-5 border-2 border-white dark:border-gray-800">
                    <AvatarImage src={profileImage} alt={displayName} />
                    <AvatarFallback className="text-xs bg-gradient-to-br from-green-200 to-teal-200 dark:from-green-800 dark:to-teal-800">
                      {displayName[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>{displayName}</span>
                </Link>
              </div>
            </CardDescription>
          </div>
          <Badge variant="secondary" className="ml-2 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
            {gameTag === 'acnl' ? '🍃 NL' : '🏝️ NH'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {error ? (
          <div className="aspect-square bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900 dark:to-orange-900 rounded-xl flex items-center justify-center text-muted-foreground text-sm border-2 border-amber-200 dark:border-amber-800">
            {error}
          </div>
        ) : (
          <div className="relative aspect-square bg-white dark:bg-gray-900 rounded-xl overflow-hidden border-4 border-amber-200 dark:border-amber-800 shadow-inner">
            <canvas
              ref={canvasRef}
              className="w-full h-full image-rendering-pixelated"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        )}

        {pattern && (
          <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            {creatorTag && (
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                <span>Creator: {creatorTag}</span>
              </div>
            )}
            {townTag && (
              <div className="flex items-center gap-1.5">
                <Home className="h-3.5 w-3.5" />
                <span>Town: {townTag}</span>
              </div>
            )}
          </div>
        )}

        {hashTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {hashTags.map((tag, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0 gap-2 bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 border-2 border-green-300 dark:border-green-700 hover:bg-green-50 dark:hover:bg-green-950 text-green-700 dark:text-green-400"
          onClick={handleDownload}
          disabled={!pattern}
        >
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
        <Button variant="ghost" size="sm" className="hover:bg-pink-100 dark:hover:bg-pink-950 text-pink-600 dark:text-pink-400">
          <Heart className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
