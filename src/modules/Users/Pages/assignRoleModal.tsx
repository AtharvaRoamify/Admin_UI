import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";

interface AssignRoleModalProps {
    visible: boolean;
    userId: string | null;
    onHide: () => void;
    getAllRoles: () => Promise<any[]>;
    getUserRoles: (userId: string) => Promise<any[]>;
    assignRoleToUser: (userId: string, roleName: string) => Promise<any>;
    removeRoleFromUser: (userId: string, roleName: string) => Promise<any>;
    onRolesUpdated?: () => void;
}

const AssignRoleModal: React.FC<AssignRoleModalProps> = ({
    visible,
    userId,
    onHide,
    getAllRoles,
    getUserRoles,
    assignRoleToUser,
    removeRoleFromUser,
    onRolesUpdated
}) => {
    const [roles, setRoles] = useState<any[]>([]);
    const [selectedRoles, setSelectedRoles] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [optionsLoading, setOptionsLoading] = useState(false);

    // Debug state changes
    useEffect(() => {
        console.log("Roles state updated:", roles);
    }, [roles]);

    useEffect(() => {
        console.log("Selected roles state updated:", selectedRoles);
    }, [selectedRoles]);

    useEffect(() => {
        console.log("useEffect triggered", { visible, userId });

        if (visible && userId) {
            console.log("Loading roles for userId:", userId);
            loadRoles(userId);
        } else {
            console.log("Resetting roles - modal not visible or no userId");
            setRoles([]);
            setSelectedRoles([]);
        }
    }, [visible, userId]);

    const loadRoles = async (id: string) => {
        setLoading(true);
        setOptionsLoading(true);
        try {
            console.log("Starting API calls...");

            const [allRolesResp, userRolesResp] = await Promise.all([
                getAllRoles().catch(err => {
                    console.error("Error in getAllRoles:", err);
                    throw err;
                }),
                getUserRoles(id).catch(err => {
                    console.error("Error in getUserRoles:", err);
                    throw err;
                })
            ]);

            console.log("API calls completed:", { allRolesResp, userRolesResp });

            // Ensure we're working with arrays
            const allRoles = Array.isArray(allRolesResp) ? allRolesResp : [];
            const userRoles = Array.isArray(userRolesResp) ? userRolesResp : [];

            const formattedAllRoles = allRoles.map((r: any) => ({
                id: r.id || r.name,
                name: r.name
            }));

            const formattedUserRoles = userRoles.map((r: any) => ({
                id: r.id || r.name,
                name: r.name
            }));

            console.log("Formatted all roles:", formattedAllRoles);
            console.log("Formatted user roles:", formattedUserRoles);

            setRoles(formattedAllRoles);
            setSelectedRoles(formattedUserRoles);
        } catch (err) {
            console.error("Failed to load roles", err);
        } finally {
            setLoading(false);
            setOptionsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!userId || loading) return;

        setLoading(true);
        try {
            const currentRoleNames = selectedRoles.map((r) => r.name);

            // Re-sync roles
            for (const role of roles) {
                if (currentRoleNames.includes(role.name)) {
                    await assignRoleToUser(userId, role.name);
                } else {
                    await removeRoleFromUser(userId, role.name);
                }
            }

            onHide();
        } catch (error) {
            console.error("Failed to save roles:", error);
        } finally {
            setLoading(false);
            if (onRolesUpdated) {
                onRolesUpdated(); // ✅ trigger parent to reload
            }
        }
    };

    const onHideHandler = () => {
        if (!loading && !optionsLoading) {
            onHide();
        }
    };

    return (
        <Dialog
            header="Assign Roles"
            visible={visible}
            style={{ width: "30rem" }}
            modal
            onHide={onHideHandler}
            pt={{
                root: { className: "rounded-lg shadow-xl" },
                header: { className: "bg-gray-100 text-gray-800 font-semibold py-4 px-6 border-b border-gray-200 rounded-t-lg" },
                content: { className: "bg-white p-6" },
                footer: { className: "bg-gray-50 px-6 py-4 border-t border-gray-200 rounded-b-lg" }
            }}
            footer={
                <div className="flex justify-end gap-3">
                    <Button
                        label="Cancel"
                        onClick={onHideHandler}
                        disabled={loading}
                        className="p-button-text text-gray-600 hover:bg-gray-100 px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors"
                    />
                    <Button
                        label="Save"
                        onClick={handleSave}
                        loading={loading}
                        disabled={optionsLoading}
                        className="bg-blue-600 border-none hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                    />
                </div>
            }
        >
            <div className="space-y-4">
                <p className="text-gray-600 text-sm">
                    Select roles to assign to this user
                </p>

                {optionsLoading ? (
                    <div className="text-center py-4">
                        <i className="pi pi-spinner pi-spin mr-2"></i>
                        Loading roles...
                    </div>
                ) : (
                    <>
                        <MultiSelect
                            value={selectedRoles.map(role => role.id)}
                            options={roles}
                            optionLabel="name"
                            optionValue="id"
                            onChange={(e) => {
                                const selectedIds = e.value;
                                const mapped = roles.filter(r => selectedIds.includes(r.id));
                                setSelectedRoles(mapped);
                            }}
                            placeholder={roles.length === 0 ? "No roles available" : "Select roles"}
                            className="w-full"
                            filter
                            display="chip"
                            maxSelectedLabels={3}
                            showSelectAll={false}
                            disabled={roles.length === 0 || loading}
                        />

                        {roles.length === 0 && !optionsLoading && (
                            <div className="text-center text-gray-500 py-2">
                                No roles available to assign
                            </div>
                        )}
                    </>
                )}

                {selectedRoles.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                            Selected Roles ({selectedRoles.length}):
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {selectedRoles.map((role) => (
                                <span
                                    key={role.id || role.name}
                                    className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full border border-blue-200"
                                >
                                    {role.name}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Dialog>
    );
};

export default AssignRoleModal;