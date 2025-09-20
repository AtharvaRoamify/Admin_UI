import { Outlet } from 'react-router-dom';
import Sidebar from './sidebar';

type LayoutProps = {
  onLogout: () => void;
  userInfo?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
};

export default function Layout({ onLogout, userInfo }: LayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar onLogout={onLogout} userInfo={userInfo} />
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}