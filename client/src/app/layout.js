
import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "MarketHub",
  description: "A multi-vendor e-commerce marketplace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
