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
  const gameTag = event.tags.find(t => t[0] === 'game')?.[1] as 'acnl' | 'acnh' || 'acnl';
  const creatorTag = event.tags.find(t => t[0] === 'creator')?.[1];
  const townTag = event.tags.find(t => t[0] === 'town')?.[1];
  const hashTags = event.tags.filter(t => t[0] === 't').map(t => t[1]);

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
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">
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
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={profileImage} alt={displayName} />
                    <AvatarFallback className="text-xs">
                      {displayName[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>{displayName}</span>
                </Link>
              </div>
            </CardDescription>
          </div>
          <Badge variant="secondary" className="ml-2">
            {gameTag.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {error ? (
          <div className="aspect-square bg-muted rounded-lg flex items-center justify-center text-muted-foreground text-sm">
            {error}
          </div>
        ) : (
          <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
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

      <CardFooter className="pt-0 gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={handleDownload}
          disabled={!pattern}
        >
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
        <Button variant="ghost" size="sm">
          <Heart className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
