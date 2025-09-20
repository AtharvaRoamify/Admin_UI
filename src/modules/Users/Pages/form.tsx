import React from "react";
import { Button } from "primereact/button";
import { Card } from 'primereact/card';
import { ErrorMessage, Form, Formik } from 'formik';
import type { FormikHelpers } from 'formik'
import type { IUsers } from "../Stores/types";
// import userValidationSchema from "../Stores/Schema";
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";

interface IUserFormProps {
    initialValues: IUsers;
    onSubmit: (values: IUsers, formikHelpers: FormikHelpers<IUsers>) => void;
    mode: 'create' | 'edit' | 'view';
    onCancel: () => void;
}

const UserForm: React.FC<IUserFormProps> = ({
    initialValues,
    onSubmit,
    mode,
    onCancel
}) => {
    const isViewMode = mode === 'view';
    const isCreateMode = mode === 'create';
console.log("mode",mode)
    return (
        <Formik
            // validationSchema={userValidationSchema}
            initialValues={initialValues}
            onSubmit={onSubmit}
        >
            {({ dirty, setFieldValue, isSubmitting, values }) => {
                return (
                    <Form>
                        <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
                            <div className="bg-white shadow-md rounded-lg mb-6">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                                        <div className="mb-4 md:mb-0">
                                            <h1 className="text-2xl font-bold text-gray-800">
                                                {isCreateMode ? 'Create New User' : mode === 'edit' ? 'Edit User' : 'View User'}
                                            </h1>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {isViewMode && (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                    <i className="pi pi-eye mr-1"></i>Read Only
                                                </span>
                                            )}
                                            {!isViewMode && (
                                                <Button
                                                    label="Save Changes"
                                                    icon="pi pi-check"
                                                    className="bg-blue-600 border-none hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm"
                                                    type="submit"
                                                    disabled={!dirty || isSubmitting}
                                                />
                                            )}
                                            <Button
                                                label="Cancel"
                                                icon="pi pi-times"
                                                className="p-button-sm p-button-outlined"
                                                onClick={onCancel}
                                                type="button"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Card className="shadow-none border-0">
                                    <div className="p-6">
                                        <h2 className="text-xl font-semibold text-gray-700 mb-6 pb-2 border-b border-gray-200">User Information</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {/* Username Field */}
                                            <div className="space-y-2">
                                                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                                    Username <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    id="username"
                                                    value={values.username}
                                                    onChange={e => setFieldValue('username', e.target.value)}
                                                    disabled={isViewMode || !isCreateMode}
                                                    placeholder="Enter username"
                                                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                />
                                                <ErrorMessage name="username" component="small" className="text-red-500 text-xs" />
                                            </div>

                                            {/* Email Field */}
                                            <div className="space-y-2">
                                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                    Email <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    id="email"
                                                    value={values.email || ''}
                                                    onChange={e => setFieldValue('email', e.target.value)}
                                                    disabled={isViewMode}
                                                    placeholder="Enter email address"
                                                    type="email"
                                                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                />
                                                <ErrorMessage name="email" component="small" className="text-red-500 text-xs" />
                                            </div>

                                            {/* First Name Field */}
                                            <div className="space-y-2">
                                                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
                                                <InputText
                                                    id="firstName"
                                                    value={values.firstName || ''}
                                                    onChange={e => setFieldValue('firstName', e.target.value)}
                                                    disabled={isViewMode}
                                                    placeholder="Enter first name"
                                                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                />
                                                <ErrorMessage name="firstName" component="small" className="text-red-500 text-xs" />
                                            </div>

                                            {/* Last Name Field */}
                                            <div className="space-y-2">
                                                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
                                                <InputText
                                                    id="lastName"
                                                    value={values.lastName || ''}
                                                    onChange={e => setFieldValue('lastName', e.target.value)}
                                                    disabled={isViewMode}
                                                    placeholder="Enter last name"
                                                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                />
                                                <ErrorMessage name="lastName" component="small" className="text-red-500 text-xs" />
                                            </div>
                                            {isCreateMode && (
                                                <div className="space-y-2">
                                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                                        Password <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText
                                                        id="password"
                                                        type="password"
                                                        value={values.password || ''}
                                                        onChange={(e) => setFieldValue('password', e.target.value)}
                                                        placeholder="Enter password"
                                                        className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                    />
                                                    <ErrorMessage name="password" component="small" className="text-red-500 text-xs" />
                                                </div>
                                            )}

                                            {/* Confirm Password */}
                                            {isCreateMode && (
                                                <div className="space-y-2">
                                                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                                        Confirm Password <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText
                                                        id="confirmPassword"
                                                        type="password"
                                                        value={values.confirmPassword || ''}
                                                        onChange={(e) => setFieldValue('confirmPassword', e.target.value)}
                                                        placeholder="Confirm password"
                                                        className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                    />
                                                    <ErrorMessage name="confirmPassword" component="small" className="text-red-500 text-xs" />
                                                </div>
                                            )}

                                            {/* Enabled Checkbox */}
                                            <div className="space-y-2">
                                                <div className="flex items-center">
                                                    <Checkbox
                                                        inputId="enabled"
                                                        name="enabled"
                                                        checked={values.enabled || false}
                                                        onChange={e => setFieldValue('enabled', e.checked)}
                                                        disabled={isViewMode}
                                                        className="mr-2"
                                                    />
                                                    <label htmlFor="enabled" className="text-sm font-medium text-gray-700">User Enabled</label>
                                                </div>
                                                <small className="text-gray-500 text-xs block mt-1">Enable or disable user access</small>
                                                <ErrorMessage name="enabled" component="small" className="text-red-500 text-xs" />
                                            </div>
                                            {/* Password Field (only in create mode) */}

                                            {/* Email Verified Checkbox */}
                                            <div className="space-y-2">
                                                <div className="flex items-center">
                                                    <Checkbox
                                                        inputId="emailVerified"
                                                        name="emailVerified"
                                                        checked={values.emailVerified || false}
                                                        onChange={e => setFieldValue('emailVerified', e.checked)}
                                                        disabled={isViewMode}
                                                        className="mr-2"
                                                    />
                                                    <label htmlFor="emailVerified" className="text-sm font-medium text-gray-700">Email Verified</label>
                                                </div>
                                                <small className="text-gray-500 text-xs block mt-1">Mark if user's email is verified</small>
                                                <ErrorMessage name="emailVerified" component="small" className="text-red-500 text-xs" />
                                            </div>

                                            {/* Required Actions (Multi-select for common actions) */}
                                            {!isCreateMode && (
                                                <div className="md:col-span-2 space-y-2">
                                                    <label htmlFor="requiredActions" className="block text-sm font-medium text-gray-700">Required Actions</label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-md">
                                                        {[
                                                            { label: 'Update Password', value: 'UPDATE_PASSWORD' },
                                                            { label: 'Update Profile', value: 'UPDATE_PROFILE' },
                                                            { label: 'Verify Email', value: 'VERIFY_EMAIL' },
                                                            { label: 'Configure OTP', value: 'CONFIGURE_TOTP' }
                                                        ].map(action => (
                                                            <div key={action.value} className="flex items-center">
                                                                <Checkbox
                                                                    inputId={action.value}
                                                                    name="requiredActions"
                                                                    value={action.value}
                                                                    checked={(values.requiredActions || []).includes(action.value)}
                                                                    onChange={(e) => {
                                                                        const currentActions = values.requiredActions || [];
                                                                        const newActions = e.checked
                                                                            ? [...currentActions, action.value]
                                                                            : currentActions.filter((a: any) => a !== action.value);
                                                                        setFieldValue('requiredActions', newActions);
                                                                    }}
                                                                    disabled={isViewMode}
                                                                    className="mr-2"
                                                                />
                                                                <label htmlFor={action.value} className="text-sm text-gray-700">
                                                                    {action.label}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <small className="text-gray-500 text-xs block">Actions the user must complete on next login</small>
                                                    <ErrorMessage name="requiredActions" component="small" className="text-red-500 text-xs" />
                                                </div>
                                            )}

                                            {/* User ID (read-only, shown only in edit/view mode) */}
                                            {!isCreateMode && values.id && (
                                                <div className="space-y-2">
                                                    <label htmlFor="id" className="block text-sm font-medium text-gray-700">User ID</label>
                                                    <InputText
                                                        id="id"
                                                        value={values.id}
                                                        disabled={true}
                                                        className="w-full p-3 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
                                                    />
                                                    <small className="text-gray-500 text-xs block">System generated unique identifier</small>
                                                </div>
                                            )}

                                            {/* Created Timestamp (read-only, shown only in edit/view mode) */}
                                            {!isCreateMode && values.createdTimestamp && (
                                                <div className="space-y-2">
                                                    <label htmlFor="createdTimestamp" className="block text-sm font-medium text-gray-700">Created Date</label>
                                                    <InputText
                                                        id="createdTimestamp"
                                                        value={new Date(values.createdTimestamp).toLocaleDateString()}
                                                        disabled={true}
                                                        className="w-full p-3 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
                                                    />
                                                    <small className="text-gray-500 text-xs block">Date when user was created</small>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </Form>
                );
            }}
        </Formik>
    );
};

export default UserForm;