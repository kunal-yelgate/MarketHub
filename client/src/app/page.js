
import HealthCheck from "@/components/common/health-check";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-8 text-gray-900">
      <div className="text-center">
        <h1 className="text-4xl font-bold">MarketHub</h1>
        <p className="mt-2 text-gray-600">
          Multi-Vendor E-Commerce Marketplace
        </p>
      </div>

      <div className="w-full max-w-lg">
        <HealthCheck />
      </div>
    </main>
  );
}
