import SiteHeader from "./SiteHeader";
import NavBar from "./NavBar";
import SiteFooter from "./SiteFooter";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#1a2547] font-sans flex flex-col">
      <SiteHeader />
      <NavBar />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}