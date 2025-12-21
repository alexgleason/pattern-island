import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, X } from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useToast } from '@/hooks/useToast';
import { readPatternFile, patternToBase64, type ACPattern } from '@/lib/acPatternUtils';
import { LoginArea } from '@/components/auth/LoginArea';

export function UploadPattern() {
  const { user } = useCurrentUser();
  const { mutate: createEvent, isPending } = useNostrPublish();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [pattern, setPattern] = useState<ACPattern | null>(null);
  const [customTitle, setCustomTitle] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await readPatternFile(file);
      setPattern(parsed);
      setCustomTitle(parsed.title); // Pre-fill with pattern's title

      toast({
        title: 'Pattern loaded',
        description: `${parsed.title} by ${parsed.creator || 'Unknown'}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to read pattern file',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!pattern) {
      toast({
        title: 'Error',
        description: 'Please select a pattern file first',
        variant: 'destructive',
      });
      return;
    }

    if (!customTitle.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a title for your pattern',
        variant: 'destructive',
      });
      return;
    }

    try {
      const base64Content = patternToBase64(pattern.rawBytes);
      const timestamp = Date.now();
      const identifier = `${timestamp}-${Math.random().toString(36).substr(2, 9)}`;

      const eventTags: string[][] = [
        ['d', identifier],
        ['title', customTitle.trim()],
        ['t', pattern.game], // Use t tag for game type
        ['alt', `Animal Crossing pattern: ${customTitle.trim()}`],
      ];

      if (pattern.creator) {
        eventTags.push(['creator', pattern.creator]);
      }

      if (pattern.town) {
        eventTags.push(['town', pattern.town]);
      }

      createEvent(
        {
          kind: 30587,
          content: base64Content,
          tags: eventTags,
        },
        {
          onSuccess: () => {
            toast({
              title: 'Pattern published!',
              description: 'Your pattern has been shared to Nostr',
            });

            // Invalidate patterns query to show new pattern
            queryClient.invalidateQueries({ queryKey: ['patterns'] });

            // Reset form
            setPattern(null);
            setCustomTitle('');

            // Reset file input
            const fileInput = document.getElementById('pattern-file') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
          },
          onError: (error) => {
            toast({
              title: 'Error',
              description: error instanceof Error ? error.message : 'Failed to publish pattern',
              variant: 'destructive',
            });
          },
        }
      );
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to publish pattern',
        variant: 'destructive',
      });
    }
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Upload Pattern</CardTitle>
          <CardDescription>
            Please log in to share your Animal Crossing patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginArea className="max-w-60" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Pattern</CardTitle>
        <CardDescription>
          Share your Animal Crossing: New Leaf (.acnl) or New Horizons (.acnh) pattern
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pattern-file">Pattern File</Label>
            <div className="flex gap-2">
              <Input
                id="pattern-file"
                type="file"
                accept=".acnl,.acnh"
                onChange={handleFileSelect}
                className="flex-1"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Select a .acnl or .acnh file from your device
            </p>
          </div>

          {pattern && (
            <div className="p-4 rounded-lg bg-muted space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {pattern.creator && `by ${pattern.creator}`}
                    {pattern.creator && pattern.town && ' • '}
                    {pattern.town && `Town: ${pattern.town}`}
                  </p>
                </div>
                <Badge variant="secondary">{pattern.game.toUpperCase()}</Badge>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Pattern Title</Label>
            <Input
              id="title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Enter a title for your pattern..."
              maxLength={40}
            />
          </div>

          <Button type="submit" disabled={!pattern || isPending} className="w-full">
            <Upload className="h-4 w-4 mr-2" />
            {isPending ? 'Publishing...' : 'Publish Pattern'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
