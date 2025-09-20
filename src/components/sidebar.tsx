import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Badge } from 'primereact/badge';
import { Tooltip } from 'primereact/tooltip';

type NavigationItem = {
  id: string;
  label: string;
  path: string;
  icon: string;
  badge?: string | number;
};

type NavigationGroup = {
  title?: string;
  items: NavigationItem[];
};

type SidebarProps = {
  onLogout: () => void;
  userInfo?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
};

const navigationGroups: NavigationGroup[] = [
  {
    items: [
      { id: 'analytics', label: 'Analytics', path: '/analytics', icon: 'pi pi-chart-line', badge: 'New' }
    ]
  },
  {
    title: 'Management',
    items: [
      { id: 'users', label: 'Users', path: '/users', icon: 'pi pi-users' },
      { id: 'reports', label: 'Reports', path: '/reports', icon: 'pi pi-file-text' },
    ]
  },
  {
    title: 'System',
    items: [
      { id: 'settings', label: 'Settings', path: '/settings', icon: 'pi pi-cog' },
    ]
  }
];

export default function Sidebar({ onLogout, userInfo }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={`bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-semibold text-gray-900">Admin Panel</span>
            </div>
          )}
          <Button
            icon={isCollapsed ? 'pi pi-chevron-right' : 'pi pi-chevron-left'}
            onClick={toggleSidebar}
            className="p-button-text p-button-rounded p-button-sm"
            tooltip={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            tooltipOptions={{ position: 'right' }}
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {navigationGroups.map((group, groupIndex) => (
          <div key={groupIndex}>
            {group.title && !isCollapsed && (
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                {group.title}
              </h3>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Tooltip target={`.nav-item-${item.id}`} content={item.label} position="right" disabled={!isCollapsed} />
                        <i className={`${item.icon} text-lg flex-shrink-0 nav-item-${item.id}`}></i>
                        {!isCollapsed && (
                          <>
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <Badge 
                                value={item.badge} 
                                severity={isActive ? "info" : "secondary"}
                                className="text-xs"
                              />
                            )}
                          </>
                        )}
                        {isActive && (
                          <div className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-700 rounded-l-md"></div>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 mb-4">
            <Avatar
              image={userInfo?.avatar}
              icon={!userInfo?.avatar ? "pi pi-user" : undefined}
              size="normal"
              shape="circle"
              className="bg-gray-200"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {userInfo?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {userInfo?.email || 'user@example.com'}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center mb-4">
            <Avatar
              image={userInfo?.avatar}
              icon={!userInfo?.avatar ? "pi pi-user" : undefined}
              size="normal"
              shape="circle"
              className="bg-gray-200"
            />
          </div>
        )}
        
        <Button
          icon="pi pi-sign-out"
          label={!isCollapsed ? "Logout" : undefined}
          onClick={onLogout}
          className="w-full p-button-outlined p-button-danger p-button-sm"
          tooltip={isCollapsed ? 'Logout' : undefined}
          tooltipOptions={{ position: 'right' }}
        />
      </div>
    </div>
  );
}