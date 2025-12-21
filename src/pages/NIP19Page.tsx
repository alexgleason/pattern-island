import { nip19 } from 'nostr-tools';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, User, Home, Calendar, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePattern } from '@/hooks/usePatterns';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { PatternCard } from '@/components/PatternCard';
import NotFound from './NotFound';

export function NIP19Page() {
  const { nip19: identifier } = useParams<{ nip19: string }>();

  if (!identifier) {
    return <NotFound />;
  }

  let decoded;
  try {
    decoded = nip19.decode(identifier);
  } catch {
    return <NotFound />;
  }

  const { type, data } = decoded;

  switch (type) {
    case 'npub':
    case 'nprofile':
      // AI agent should implement profile view here
      return <ProfileView pubkey={type === 'npub' ? data : data.pubkey} />;

    case 'note':
      // AI agent should implement note view here
      return <div>Note placeholder</div>;

    case 'nevent':
      // AI agent should implement event view here
      return <div>Event placeholder</div>;

    case 'naddr':
      // Handle addressable event (pattern) view
      if (data.kind === 30587) {
        return <PatternView author={data.pubkey} identifier={data.identifier} />;
      }
      return <NotFound />;

    default:
      return <NotFound />;
  }
}

function PatternView({ author, identifier }: { author: string; identifier: string }) {
  const { data: event, isLoading, error } = usePattern(author, identifier);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-green-950 dark:via-blue-950 dark:to-purple-950">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return <NotFound />;
  }

  const titleTag = event.tags.find(t => t[0] === 'title')?.[1] || 'Untitled Pattern';

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-sky-950 dark:via-amber-950 dark:to-green-950">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <Button variant="ghost" className="hover:bg-amber-100 dark:hover:bg-amber-900" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Pattern Island
            </Link>
          </Button>
        </div>

        <div className="space-y-6">
          <div className="text-center space-y-2 bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-amber-200 dark:border-amber-800 shadow-md">
            <h1 className="text-3xl font-bold text-green-700 dark:text-green-400">{titleTag}</h1>
            <p className="text-amber-700 dark:text-amber-400">
              Shared on {new Date(event.created_at * 1000).toLocaleDateString()} 🌸
            </p>
          </div>

          <PatternCard event={event} />
        </div>
      </div>
    </div>
  );
}

function ProfileView({ pubkey }: { pubkey: string }) {
  const author = useAuthor(pubkey);
  const metadata = author.data?.metadata;
  const displayName = metadata?.name || genUserName(pubkey);
  const profileImage = metadata?.picture;
  const about = metadata?.about;
  const website = metadata?.website;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-sky-950 dark:via-amber-950 dark:to-green-950">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <Button variant="ghost" className="hover:bg-amber-100 dark:hover:bg-amber-900" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Pattern Island
            </Link>
          </Button>
        </div>

        <Card className="border-2 border-amber-200 dark:border-amber-800 shadow-lg bg-white/90 dark:bg-gray-950/90">
          <CardHeader className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-4 border-white dark:border-gray-800 shadow-md">
                <AvatarImage src={profileImage} alt={displayName} />
                <AvatarFallback className="text-2xl bg-gradient-to-br from-green-200 to-teal-200 dark:from-green-800 dark:to-teal-800">
                  {displayName[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl text-green-700 dark:text-green-400">{displayName}</CardTitle>
                {metadata?.nip05 && (
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <User className="h-3.5 w-3.5" />
                    {metadata.nip05}
                  </CardDescription>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {about && (
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{about}</p>
            )}

            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-teal-600 dark:text-teal-400 hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                {website}
              </a>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}