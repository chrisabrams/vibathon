import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Check, Loader2, Upload } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error';
}

function ProgressBar({
  value,
  max = 100,
  showLabel = true,
  size = 'md',
  variant = 'default',
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const variantClasses = {
    default: 'bg-primary',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-muted rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`h-full transition-all duration-300 ease-out ${variantClasses[variant]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-muted-foreground mt-1 text-right">{Math.round(percentage)}%</p>
      )}
    </div>
  );
}

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between w-full">
      {steps.map((step, index) => (
        <div key={step} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                index < currentStep
                  ? 'bg-primary text-primary-foreground'
                  : index === currentStep
                    ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {index < currentStep ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            <span
              className={`text-xs mt-1 ${index <= currentStep ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {step}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`flex-1 h-0.5 mx-2 ${index < currentStep ? 'bg-primary' : 'bg-muted'}`}
              style={{ minWidth: '40px' }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function ProgressIndicatorsExample() {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const steps = ['Account', 'Profile', 'Settings', 'Complete'];

  // Animated progress
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsRunning(false);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning]);

  const handleReset = () => {
    setProgress(0);
    setIsRunning(false);
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsUploading(false), 1000);
          return 100;
        }
        // Simulate variable upload speed
        return prev + Math.random() * 15;
      });
    }, 200);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Progress Indicators</CardTitle>
          <CardDescription>
            Progress bars, step indicators, and loading spinners
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Progress Bar Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Progress Bars</h3>

            {/* Animated Progress */}
            <div className="p-4 border rounded-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Animated Progress</span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRunning(!isRunning)}
                    disabled={progress >= 100}
                  >
                    {isRunning ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <ProgressBar value={progress} />
            </div>

            {/* Size Variants */}
            <div className="p-4 border rounded-md space-y-4">
              <span className="text-sm">Size Variants</span>
              <div className="space-y-3">
                <div>
                  <span className="text-xs text-muted-foreground">Small</span>
                  <ProgressBar value={60} size="sm" showLabel={false} />
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Medium</span>
                  <ProgressBar value={60} size="md" showLabel={false} />
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Large</span>
                  <ProgressBar value={60} size="lg" showLabel={false} />
                </div>
              </div>
            </div>

            {/* Color Variants */}
            <div className="p-4 border rounded-md space-y-4">
              <span className="text-sm">Status Variants</span>
              <div className="space-y-3">
                <ProgressBar value={75} variant="default" showLabel={false} />
                <ProgressBar value={100} variant="success" showLabel={false} />
                <ProgressBar value={50} variant="warning" showLabel={false} />
                <ProgressBar value={25} variant="error" showLabel={false} />
              </div>
            </div>
          </div>

          {/* Step Indicator Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Step Indicator</h3>
            <div className="p-4 border rounded-md space-y-4">
              <StepIndicator steps={steps} currentStep={currentStep} />
              <div className="flex justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
                  disabled={currentStep === steps.length - 1}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>

          {/* Spinners Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Loading Spinners</h3>
            <div className="p-4 border rounded-md">
              <div className="flex items-center justify-around">
                <div className="text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  <span className="text-xs text-muted-foreground mt-2 block">Spinner</span>
                </div>
                <div className="text-center">
                  <div className="h-6 w-6 mx-auto border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-muted-foreground mt-2 block">CSS Spinner</span>
                </div>
                <div className="text-center">
                  <div className="flex gap-1 mx-auto justify-center">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-primary rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground mt-2 block">Dots</span>
                </div>
              </div>
            </div>
          </div>

          {/* Upload Progress Example */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Upload Progress Example</h3>
            <div className="p-4 border rounded-md space-y-4">
              <Button onClick={simulateUpload} disabled={isUploading}>
                <Upload className="h-4 w-4 mr-2" />
                {isUploading ? 'Uploading...' : 'Simulate Upload'}
              </Button>
              {isUploading && (
                <div className="space-y-2">
                  <ProgressBar
                    value={uploadProgress}
                    variant={uploadProgress >= 100 ? 'success' : 'default'}
                  />
                  <p className="text-xs text-muted-foreground">
                    {uploadProgress >= 100 ? 'Upload complete!' : 'Uploading file...'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Progress Bar</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`function ProgressBar({ value, max = 100 }) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="w-full bg-muted rounded-full h-2">
      <div
        className="h-full bg-primary rounded-full transition-all"
        style={{ width: \`\${percentage}%\` }}
      />
    </div>
  );
}

// Animated progress with useEffect
const [progress, setProgress] = useState(0);

useEffect(() => {
  const interval = setInterval(() => {
    setProgress(prev => {
      if (prev >= 100) {
        clearInterval(interval);
        return 100;
      }
      return prev + 5;
    });
  }, 100);

  return () => clearInterval(interval);
}, []);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
