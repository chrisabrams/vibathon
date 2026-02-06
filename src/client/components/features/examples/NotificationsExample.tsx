import { Bell, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { useToast } from '@/client/components/ui/use-toast';

export function NotificationsExample() {
  const { toast } = useToast();

  const showSuccessToast = () => {
    toast({
      title: 'Success!',
      description: 'Your changes have been saved successfully.',
    });
  };

  const showErrorToast = () => {
    toast({
      title: 'Error',
      description: 'Something went wrong. Please try again.',
      variant: 'destructive',
    });
  };

  const showInfoToast = () => {
    toast({
      title: 'Did you know?',
      description: 'You can customize toast duration and styling.',
    });
  };

  const showActionToast = () => {
    toast({
      title: 'Item deleted',
      description: 'The item has been moved to trash.',
      action: (
        <Button variant="outline" size="sm" onClick={() => console.log('Undo clicked')}>
          Undo
        </Button>
      ),
    });
  };

  const showPromiseToast = async () => {
    toast({
      title: 'Saving...',
      description: 'Please wait while we save your data.',
    });

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast({
      title: 'Saved!',
      description: 'Your data has been saved successfully.',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Toast Notifications</CardTitle>
          <CardDescription>
            Show feedback to users with toast notifications. Built on Radix UI Toast.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Toast Types */}
          <div className="grid gap-4 md:grid-cols-2">
            <Button onClick={showSuccessToast} className="justify-start" variant="outline">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              Success Toast
            </Button>
            <Button onClick={showErrorToast} className="justify-start" variant="outline">
              <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
              Error Toast
            </Button>
            <Button onClick={showInfoToast} className="justify-start" variant="outline">
              <Info className="h-4 w-4 mr-2 text-blue-500" />
              Info Toast
            </Button>
            <Button onClick={showActionToast} className="justify-start" variant="outline">
              <AlertTriangle className="h-4 w-4 mr-2 text-yellow-500" />
              Toast with Action
            </Button>
          </div>

          {/* Async Example */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Async Operations</h4>
            <Button onClick={showPromiseToast}>
              <Bell className="h-4 w-4 mr-2" />
              Save with Loading Toast
            </Button>
          </div>

          {/* Alert Patterns */}
          <div className="border-t pt-4 space-y-3">
            <h4 className="font-medium">Inline Alert Patterns</h4>

            <div className="p-4 rounded-md bg-green-50 border border-green-200 flex gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-800">Success</p>
                <p className="text-sm text-green-700">Your profile has been updated.</p>
              </div>
            </div>

            <div className="p-4 rounded-md bg-red-50 border border-red-200 flex gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700">Failed to connect to server.</p>
              </div>
            </div>

            <div className="p-4 rounded-md bg-yellow-50 border border-yellow-200 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-yellow-800">Warning</p>
                <p className="text-sm text-yellow-700">Your session will expire in 5 minutes.</p>
              </div>
            </div>

            <div className="p-4 rounded-md bg-blue-50 border border-blue-200 flex gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-blue-800">Info</p>
                <p className="text-sm text-blue-700">New features are available.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: useToast Hook</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { useToast } from '@/components/ui/use-toast';

function MyComponent() {
  const { toast } = useToast();

  const handleSave = async () => {
    try {
      await saveData();
      toast({
        title: 'Saved!',
        description: 'Your changes have been saved.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save changes.',
        variant: 'destructive',
      });
    }
  };
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
