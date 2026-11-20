import Sidebar from "@/components/ui-web/Sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar />
      <main className="transition-all duration-300 lg:ml-64 ">{children}</main>
    </>
  );
}
