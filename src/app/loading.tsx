import { LoadingScreen } from "@/ui/components/loading-screen";

/** Route-level wait (Next.js streams this while a page loads): the full-screen Collably loader. */
export default function RouteLoading() {
  return <LoadingScreen />;
}
