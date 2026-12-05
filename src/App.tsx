import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { AppRouter } from '@/src/app/router/AppRouter';

export default function App() {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}
