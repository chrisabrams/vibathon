import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { zodValidator } from '@tanstack/zod-form-adapter';
import { Plus, Trash2, Check } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { createExampleItemSchema } from '@/shared/schemas/example';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Textarea } from '@/client/components/ui/textarea';
import { Label } from '@/client/components/ui/label';
import { Checkbox } from '@/client/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/client/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/client/components/ui/dialog';
import { Skeleton } from '@/client/components/ui/skeleton';
import { useToast } from '@/client/components/ui/use-toast';

export function TodoExample() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const utils = trpc.useUtils();

  // Queries
  const itemsQuery = trpc.example.list.useQuery();

  // Mutations
  const createMutation = trpc.example.create.useMutation({
    onSuccess: () => {
      utils.example.list.invalidate();
      setIsDialogOpen(false);
      toast({
        title: 'Item created',
        description: 'Your new item has been added.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateMutation = trpc.example.update.useMutation({
    onSuccess: () => {
      utils.example.list.invalidate();
    },
  });

  const deleteMutation = trpc.example.delete.useMutation({
    onSuccess: () => {
      utils.example.list.invalidate();
      toast({
        title: 'Item deleted',
        description: 'The item has been removed.',
      });
    },
  });

  // TanStack Form
  const form = useForm({
    defaultValues: {
      title: '',
      description: '',
      completed: false,
    },
    onSubmit: async ({ value }) => {
      createMutation.mutate(value);
    },
    validatorAdapter: zodValidator(),
    validators: {
      onChange: createExampleItemSchema,
    },
  });

  // Loading state
  if (itemsQuery.isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  // Error state
  if (itemsQuery.error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Error: {itemsQuery.error.message}</p>
        </CardContent>
      </Card>
    );
  }

  const items = itemsQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          {items.length} item{items.length !== 1 ? 's' : ''}
        </p>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Item</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit();
              }}
              className="space-y-4"
            >
              <form.Field
                name="title"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Title</Label>
                    <Input
                      id={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Enter a title..."
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors.join(', ')}
                      </p>
                    )}
                  </div>
                )}
              />

              <form.Field
                name="description"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description (optional)</Label>
                    <Textarea
                      id={field.name}
                      value={field.state.value ?? ''}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Enter a description..."
                      rows={3}
                    />
                  </div>
                )}
              />

              <form.Subscribe
                selector={(state) => [state.canSubmit]}
                children={([canSubmit]) => (
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!canSubmit || createMutation.isPending}
                  >
                    {createMutation.isPending ? 'Creating...' : 'Create Item'}
                  </Button>
                )}
              />
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Items List */}
      {items.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            No items yet. Create your first one!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={item.completed}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          id: item.id,
                          data: { completed: !!checked },
                        })
                      }
                      className="mt-1"
                    />
                    <div>
                      <CardTitle
                        className={`text-lg ${item.completed ? 'line-through text-muted-foreground' : ''}`}
                      >
                        {item.title}
                      </CardTitle>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteMutation.mutate({ id: item.id })}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              {item.completed && (
                <CardContent className="pt-0">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Check className="h-3 w-3" />
                    Completed
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
