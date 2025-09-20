// useKeycloakUsers.ts
import type {
  IUsers,
  IUsersHooks,
  IGetAllUsersRequest
} from './types';
import { toast } from 'react-toastify';
import useAdminAppService from "../../../utils/axios";

const UseKeycloakUsers = (): IUsersHooks => {
  const adminAppService = useAdminAppService;

  const createUser = async (values: IUsers) => {
    try {
      const finalValues = {
        ...values,
        enabled: values.enabled ?? true, // Default to enabled if not specified
        emailVerified: values.emailVerified ?? false, // Default to false if not specified
      };

      const response = await adminAppService.post('/auth/users/createuser', finalValues);
      toast.success('User created successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
      throw error;
    }
  };

  const updateUser = async (userId: string, values: Partial<IUsers>) => {
    try {
      const response = await adminAppService.put(`/auth/users/${userId}`, values);
      toast.success('User updated successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user');
      throw error;
    }
  };

  const getUserById = async (userId: string) => {
    try {
      const response = await adminAppService.get(`/auth/users/${userId}`);
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to get user');
      throw error;
    }
  };

  const getAllUsers = async (limit: number, offset: number, search?: string, filters?: Partial<IGetAllUsersRequest>) => {
    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('first', offset.toString());
      params.append('max', limit.toString());

      if (search) {
        params.append('search', search);
      }

      // Add additional filters if provided
      if (filters) {
        if (filters.username) params.append('username', filters.username);
        if (filters.email) params.append('email', filters.email);
        if (filters.firstName) params.append('firstName', filters.firstName);
        if (filters.lastName) params.append('lastName', filters.lastName);
        if (filters.emailVerified !== undefined) params.append('emailVerified', filters.emailVerified.toString());
        if (filters.enabled !== undefined) params.append('enabled', filters.enabled.toString());
        if (filters.exact !== undefined) params.append('exact', filters.exact.toString());
        if (filters.briefRepresentation !== undefined) params.append('briefRepresentation', filters.briefRepresentation.toString());
        if (filters.q) params.append('q', filters.q);
        if (filters.idpAlias) params.append('idpAlias', filters.idpAlias);
        if (filters.idpUserId) params.append('idpUserId', filters.idpUserId);
      }

      const queryString = params.toString();
      const response = await adminAppService.get(`/auth/users/getuserslist?${queryString}`);

      return response.data;
    } catch (error: any) {
      console.log("Full error object:", error);
      const backendError = error.response?.data?.error;

      toast.error(backendError || error.message || 'Failed to get users list');
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await adminAppService.delete(`/auth/users/${userId}`);
      toast.success('User deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
      throw error;
    }
  };

  // Additional user management functions specific to Keycloak
  const resetUserPassword = async (userId: string, newPassword: string, temporary: boolean = true) => {
    try {
      const credentialRepresentation = {
        type: 'password',
        value: newPassword,
        temporary: temporary
      };

      const response = await adminAppService.put(`/admin/realms/{realm}/users/${userId}/reset-password`, credentialRepresentation);
      toast.success('Password reset successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to reset password');
      throw error;
    }
  };

  const sendVerifyEmail = async (userId: string) => {
    try {
      const response = await adminAppService.put(`/admin/realms/{realm}/users/${userId}/send-verify-email`);
      toast.success('Verification email sent successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to send verification email');
      throw error;
    }
  };

  const getUserGroups = async (userId: string) => {
    try {
      const response = await adminAppService.get(`/admin/realms/{realm}/users/${userId}/groups`);
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to get user groups');
      throw error;
    }
  };

  const addUserToGroup = async (userId: string, groupId: string) => {
    try {
      const response = await adminAppService.put(`/admin/realms/{realm}/users/${userId}/groups/${groupId}`);
      toast.success('User added to group successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to add user to group');
      throw error;
    }
  };

  const removeUserFromGroup = async (userId: string, groupId: string) => {
    try {
      const response = await adminAppService.delete(`/admin/realms/{realm}/users/${userId}/groups/${groupId}`);
      toast.success('User removed from group successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove user from group');
      throw error;
    }
  };

  const getUserRoles = async (userId: string) => {
    try {
      const response = await adminAppService.get(`/auth/roles/${userId}/role-mappings`);
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to get user roles');
      throw error;
    }
  };

  const getUserSessions = async (userId: string) => {
    try {
      const response = await adminAppService.get(`/admin/realms/{realm}/users/${userId}/sessions`);
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to get user sessions');
      throw error;
    }
  };

  const logoutUser = async (userId: string) => {
    try {
      const response = await adminAppService.post(`/admin/realms/{realm}/users/${userId}/logout`);
      toast.success('User logged out successfully');
      return response.data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to logout user');
      throw error;
    }
  };

  // inside UseKeycloakUsers
const getAllRoles = async () => {
  try {
    const response = await adminAppService.get(`/auth/roles`);
    console.log("response of roles from the backend", response.data.data)
    return response.data.data;
  } catch (error: any) {
    toast.error(error.message || 'Failed to fetch roles');
    throw error;
  }
};

const assignRoleToUser = async (userId: string, roleName: string) => {
  try {
    const response = await adminAppService.post(`/auth/roles/${userId}/roles`, { roleName });
    toast.success(`Role ${roleName} assigned successfully`);
    return response.data;
  } catch (error: any) {
    toast.error(error.message || 'Failed to assign role');
    throw error;
  }
};

const removeRoleFromUser = async (userId: string, roleName: string) => {
  try {
    const response = await adminAppService.delete(`/auth/roles/${userId}/roles`, {
      data: { roleName }
    });
    toast.success(`Role ${roleName} removed successfully`);
    return response.data;
  } catch (error: any) {
    toast.error(error.message || 'Failed to remove role');
    throw error;
  }
};

return [
  {
    createUser,
    updateUser,
    getAllUsers,
    getUserById,
    deleteUser,
    resetUserPassword,
    sendVerifyEmail,
    getUserGroups,
    addUserToGroup,
    removeUserFromGroup,
    getUserRoles,
    getUserSessions,
    logoutUser,
    getAllRoles,         // ✅ new
    assignRoleToUser,    // ✅ new
    removeRoleFromUser,  // ✅ new
  }
];

};

export default UseKeycloakUsers;