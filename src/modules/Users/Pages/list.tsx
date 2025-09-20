import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import moment from 'moment';
import Pagination from '../../../../src/components/Pagination';
import UseKeycloakUsers from '../Stores/hook';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import type { IUsers } from '../Stores/types';
import 'primeicons/primeicons.css';
import { useAuth } from '../../../auth/store/authContext';
import AssignRoleModal from './assignRoleModal';

interface IUserWithRoles extends IUsers {
  roles: string[];
}

const UserList: React.FC = () => {
  const { tokens } = useAuth();
  const navigate = useNavigate();
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [{ getAllRoles, getUserRoles, assignRoleToUser, removeRoleFromUser, getAllUsers, deleteUser }] = UseKeycloakUsers();
  const [loading, setLoading] = useState(false);
  const [usersWithRoles, setUsersWithRoles] = useState<IUserWithRoles[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [globalFilter, setGlobalFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [first, setFirst] = useState(0);
  const pageSize = 10;

  const decodeJwt = (token: string): any => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const claims = tokens?.access_token ? decodeJwt(tokens.access_token) : null;
  const currentUsername = claims?.preferred_username || claims?.email;

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, globalFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await getAllUsers(pageSize, first, globalFilter);

      // Note: You'll need to adjust your API to return total count separately
      // For now, using response.length as a placeholder
      setTotalCount(response?.length || 0);

      if (response && response.length > 0) {
        const usersWithRolesData = await Promise.all(
          response.map(async (user: IUsers) => {
            try {
              const roles = await getUserRoles(user.id!);
              return {
                ...user,
                roles: roles?.map((r: any) => r.name) || []
              };
            } catch (err) {
              console.error("failed to fetch roles for user", user.id, err);
              return {
                ...user,
                roles: []
              };
            }
          })
        );

        setUsersWithRoles(usersWithRolesData);
      } else {
        setUsersWithRoles([]);
      }
    } catch (error) {
      console.error("error loading users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClick = () => {
    setGlobalFilter(searchText);
    setCurrentPage(1);
    setFirst(0);
  };

  const handleSearchInputChange = (value: string) => {
    setSearchText(value);
    if (value === '') {
      setGlobalFilter('');
      setCurrentPage(1);
      setFirst(0);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearchClick();
  };

  const handleDelete = (userId: string) => {
    confirmDialog({
      header: 'Confirm Deletion',
      message: (
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <i className="pi pi-exclamation-triangle text-5xl text-red-500" />
          <div>
            <p className="text-lg font-bold text-gray-800">Are you sure you want to delete this user?</p>
            <p className="text-sm text-gray-600 mt-1">This action cannot be undone.</p>
          </div>
        </div>
      ),
      acceptLabel: 'Yes, Delete',
      rejectLabel: 'Cancel',
      accept: async () => {
        try {
          await deleteUser(userId);
          await loadUsers();
        } catch (err) {
          console.error('delete failed', err);
        }
      },
      reject: () => {
        /* no-op on cancel */
      },
      pt: {
        root: { className: 'rounded-2xl shadow-xl border-none bg-white' },
        header: { className: 'bg-gray-50 rounded-t-2xl pt-4 px-6 pb-0' },
        headerTitle: { className: 'text-xl font-bold text-gray-800' },
        content: { className: 'px-6' },
        footer: { className: 'px-6 pb-4 pt-0' },
        acceptButton: {
          root: {
            className:
              'bg-red-600 hover:bg-red-700 border-red-600 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 ease-in-out focus:ring-2 focus:ring-red-400 focus:ring-offset-2',
          },
        },
        rejectButton: {
          root: {
            className:
              'bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 transition-all duration-200 ease-in-out focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 shadow-sm',
          },
        },
      },
    });
  };

  const onPageChange = (event: { first: number; rows: number; page: number; pageCount: number }) => {
    setFirst(event.first);
    setCurrentPage(event.page + 1);
  };

  const nameBodyTemplate = (rowData: IUserWithRoles) => {
    const fullName = [rowData.firstName, rowData.lastName].filter(Boolean).join(" ");
    const isCurrentUser =
      rowData.username === currentUsername || rowData.email === currentUsername;

    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-2 font-medium text-gray-900">
          {rowData.username}
          {isCurrentUser && (
            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full border border-blue-200">
              You
            </span>
          )}
        </div>
        {fullName && <div className="text-sm text-gray-500">{fullName}</div>}

        {/* Roles */}
        <div className="flex flex-wrap gap-1 mt-1">
          {rowData.roles.map((role) => (
            <span
              key={role}
              className="bg-purple-100 text-purple-700 text-xs font-medium px-2 py-0.5 rounded-full"
            >
              {role}
            </span>
          ))}
          {rowData.roles.length === 0 && (
            <span className="text-gray-400 text-xs">No roles assigned</span>
          )}
        </div>
      </div>
    );
  };

  const emailBodyTemplate = (rowData: IUserWithRoles) => rowData.email || <span className="text-gray-400">-</span>;

  const dateBodyTemplate = (rowData: IUserWithRoles) =>
    rowData.createdTimestamp ? moment(rowData.createdTimestamp).format('DD/MM/YYYY HH:mm') : <span className="text-gray-400">-</span>;

  const actionBodyTemplate = (rowData: IUserWithRoles) => {
    return (
      <div className="flex gap-1">
        <Button
          icon="pi pi-eye"
          className="p-button-rounded p-button-text p-button-plain text-blue-500 hover:bg-blue-100"
          onClick={() => navigate(`/users/${rowData.id}/view`, { state: { isEdit: false, id: rowData.id } })}
          tooltip="View User"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-text p-button-plain text-green-500 hover:bg-green-100"
          onClick={() => navigate(`/users/${rowData.id}/edit`, { state: { isEdit: true, id: rowData.id } })}
          tooltip="Edit User"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-users"
          className="p-button-rounded p-button-text text-purple-500 hover:bg-purple-100"
          onClick={() => {
            setSelectedUserId(rowData.id!);
            setRoleModalVisible(true);
          }}
          tooltip="Assign Roles"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-text text-red-500 hover:bg-red-100"
          tooltip="Delete User"
          tooltipOptions={{ position: 'top' }}
          onClick={() => handleDelete(rowData.id!)}
        />
      </div>
    );
  };

  const columns = [
    { field: 'username', header: 'User', body: nameBodyTemplate },
    { field: 'email', header: 'Email', body: emailBodyTemplate },
    { field: 'createdTimestamp', header: 'Created', body: dateBodyTemplate },
    { field: 'actions', header: 'Actions', body: actionBodyTemplate, headerStyle: { width: '140px' } },
  ];

  return (
    <>
      <ConfirmDialog />

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
              <div className="hidden md:block w-px h-6 bg-gray-300" />
            </div>

            <div className="flex flex-col md:flex-row items-stretch gap-3">
              <div className="flex gap-2">
                <div className="relative">
                  <InputText
                    placeholder="Search users..."
                    value={searchText}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    onKeyDown={handleKeyPress}
                    className="w-full md:w-64 pr-10"
                  />
                  <Button
                    icon="pi pi-search"
                    className="!absolute right-0 top-0 h-full p-button-text text-gray-500"
                    onClick={handleSearchClick}
                  />
                </div>
                <Button
                  icon="pi pi-sync"
                  className="p-button-outlined border-gray-300 text-gray-600 hover:bg-gray-100"
                  onClick={loadUsers}
                  tooltip="Refresh"
                />
              </div>

              <Button
                label="New User"
                icon="pi pi-plus"
                className="bg-blue-600 border-none hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm"
                onClick={() => navigate(`/users/create`)}
              />
            </div>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <DataTable
            value={usersWithRoles || []}
            loading={loading}
            globalFilter={globalFilter}
            emptyMessage="No users found."
            className="p-datatable-sm"
            loadingIcon="pi pi-spinner pi-spin"
          >
            {columns?.map((col) => (
              <Column
                key={col.field}
                {...col}
                headerClassName="bg-gray-100 text-gray-700 font-semibold py-3 px-4 border-b border-gray-200"
                bodyClassName="py-3 px-4 border-b border-gray-200"
              />
            ))}
          </DataTable>

          {usersWithRoles.length > 0 && (
            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
              <Pagination
                first={first}
                rows={pageSize}
                totalRecords={totalCount}
                onPageChange={onPageChange}
              />
            </div>
          )}
        </div>

        {usersWithRoles.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <i className="pi pi-users text-4xl text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-500 mb-1">No users found</h3>
            <p className="text-gray-400 text-sm">Try adjusting your search or create a new user</p>
          </div>
        )}
      </div>

      <AssignRoleModal
        visible={roleModalVisible}
        userId={selectedUserId}
        onHide={() => setRoleModalVisible(false)}
        getAllRoles={getAllRoles}
        getUserRoles={getUserRoles}
        assignRoleToUser={assignRoleToUser}
        removeRoleFromUser={removeRoleFromUser}
        onRolesUpdated={loadUsers} // ✅ correct prop name
      />
    </>
  );
};

export default UserList;