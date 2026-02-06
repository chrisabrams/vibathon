import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { zodValidator } from '@tanstack/zod-form-adapter';
import { z } from 'zod';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Label } from '@/client/components/ui/label';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const steps = [
  { id: 'personal', title: 'Personal Info' },
  { id: 'project', title: 'Project Details' },
  { id: 'review', title: 'Review' },
];

// Schemas for each step
const personalSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const projectSchema = z.object({
  projectName: z.string().min(3, 'Project name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

export function WizardExample() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      projectName: '',
      description: '',
    },
    onSubmit: async ({ value }) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log('Form submitted:', value);
      setIsSubmitted(true);
    },
    validatorAdapter: zodValidator(),
  });

  const validateCurrentStep = async () => {
    if (currentStep === 0) {
      const nameField = form.getFieldValue('name');
      const emailField = form.getFieldValue('email');
      const result = personalSchema.safeParse({ name: nameField, email: emailField });
      return result.success;
    }
    if (currentStep === 1) {
      const projectName = form.getFieldValue('projectName');
      const description = form.getFieldValue('description');
      const result = projectSchema.safeParse({ projectName, description });
      return result.success;
    }
    return true;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (isSubmitted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold">Submission Complete!</h3>
            <p className="text-muted-foreground">
              Your project has been submitted successfully.
            </p>
            <Button onClick={() => { setIsSubmitted(false); setCurrentStep(0); form.reset(); }}>
              Start Over
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Multi-step Form Wizard</CardTitle>
          <CardDescription>
            Break complex forms into manageable steps with per-step validation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index < currentStep
                      ? 'bg-primary text-primary-foreground'
                      : index === currentStep
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index < currentStep ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <span className={`ml-2 text-sm ${index === currentStep ? 'font-medium' : 'text-muted-foreground'}`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className={`w-12 h-0.5 mx-2 ${index < currentStep ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Form Steps */}
          <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
            {currentStep === 0 && (
              <div className="space-y-4">
                <form.Field
                  name="name"
                  validators={{ onChange: z.string().min(2, 'Name must be at least 2 characters') }}
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Full Name</Label>
                      <Input
                        id={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="John Doe"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">{field.state.meta.errors.join(', ')}</p>
                      )}
                    </div>
                  )}
                />
                <form.Field
                  name="email"
                  validators={{ onChange: z.string().email('Invalid email') }}
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Email</Label>
                      <Input
                        id={field.name}
                        type="email"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="john@example.com"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">{field.state.meta.errors.join(', ')}</p>
                      )}
                    </div>
                  )}
                />
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <form.Field
                  name="projectName"
                  validators={{ onChange: z.string().min(3, 'Project name must be at least 3 characters') }}
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Project Name</Label>
                      <Input
                        id={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="My Awesome Project"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">{field.state.meta.errors.join(', ')}</p>
                      )}
                    </div>
                  )}
                />
                <form.Field
                  name="description"
                  validators={{ onChange: z.string().min(10, 'Description must be at least 10 characters') }}
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Description</Label>
                      <Textarea
                        id={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="Describe your project..."
                        rows={4}
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-sm text-destructive">{field.state.meta.errors.join(', ')}</p>
                      )}
                    </div>
                  )}
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="font-medium">Review Your Information</h3>
                <div className="bg-muted rounded-md p-4 space-y-2">
                  <p><span className="text-muted-foreground">Name:</span> {form.getFieldValue('name')}</p>
                  <p><span className="text-muted-foreground">Email:</span> {form.getFieldValue('email')}</p>
                  <p><span className="text-muted-foreground">Project:</span> {form.getFieldValue('projectName')}</p>
                  <p><span className="text-muted-foreground">Description:</span> {form.getFieldValue('description')}</p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-6">
              <Button type="button" variant="outline" onClick={handleBack} disabled={currentStep === 0}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              {currentStep < steps.length - 1 ? (
                <Button type="button" onClick={handleNext}>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button type="submit">
                  Submit
                  <Check className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
