// tRPC context - add authentication, database connections, etc. here
export interface Context {
  // Add context properties here as needed
  // Example: user?: { id: string; email: string };
  // Example: db: Database;
}

export function createContext(): Context {
  return {
    // Initialize context properties
  };
}
