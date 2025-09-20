import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import UserForm from './form';
import { toast } from 'react-toastify';
import UseKeycloakUsers from '../Stores/hook';
import type { IUsers } from '../Stores/types';

const UserView: React.FC = () => {
    const navigate = useNavigate();
    const { id, mode } = useParams<{ id: string; mode: string }>();
    const [{ getUserById, createUser, updateUser }] = UseKeycloakUsers();
    const [loading, setLoading] = useState(true);
    const [initialValues, setInitialValues] = useState<IUsers>({
        username: '',
        enabled: true,
        emailVerified: false,
        email: '',
        firstName: '',
        password: '',
        lastName: '',
        requiredActions: []
    });

    useEffect(() => {
        if (id && mode !== 'create') {
            loadUser();
        } else {
            setLoading(false);
        }
        //eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const loadUser = async () => {
        try {
            setLoading(true);
            const user = await getUserById(id!);
            setInitialValues({
                ...user,
                // Ensure required fields have default values
                username: user.username || '',
                enabled: user.enabled !== undefined ? user.enabled : true,
                emailVerified: user.emailVerified || false,
                email: user.email || '',
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                requiredActions: user.requiredActions || []
            });
        } catch (error) {
            toast.error("Failed to load user");
            console.error('Error loading user:', error);
            navigate('/users'); // Navigate back to list if user not found
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (values: IUsers) => {
        try {
            setLoading(true);
            
            if (mode === 'create') {
                console.log("Creating new user with values:", values);
                
                // Prepare user data for creation
                const createUserData: IUsers = {
                    username: values.username,
                    enabled: values.enabled !== undefined ? values.enabled : true,
                    emailVerified: values.emailVerified || false,
                    email: values.email || undefined,
                    firstName: values.firstName || undefined,
                    lastName: values.lastName || undefined,
                    password: values.password || undefined,
                    // Don't include requiredActions in create - they're set after creation
                };

                await createUser(createUserData);
                navigate('/users');
                
            } else if (mode === 'edit' && id) {
                console.log("Updating user with values:", values);
                
                // Prepare user data for update (exclude read-only fields)
                const updateUserData: Partial<IUsers> = {
                    enabled: values.enabled,
                    emailVerified: values.emailVerified,
                    email: values.email,
                    firstName: values.firstName,
                    lastName: values.lastName,
                    requiredActions: values.requiredActions
                    // username and id are typically not updatable
                };

                await updateUser(id, updateUserData);
                navigate('/users');
            }
        } catch (error) {
            console.error('Error saving user:', error);
            toast.error('Failed to save user');
        } finally {
            setLoading(false);
        }
    };
    
    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner">
                    <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }}></i>
                    <p>Loading user data...</p>
                </div>
            </div>
        );
    }

    return (
        <UserForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            mode={mode as 'create' | 'edit' | 'view'}
            onCancel={() => navigate('/users')}
        />
    );
};

export default UserView;