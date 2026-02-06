import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/example')({
  component: ExampleLayout,
});

function ExampleLayout() {
  return <Outlet />;
}
