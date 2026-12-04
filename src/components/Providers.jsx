import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";

export default function Providers({ store, queryClient, children }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </Provider>
  );
}