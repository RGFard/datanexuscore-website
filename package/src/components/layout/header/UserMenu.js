import React from "react";

import { useAuth } from "../../../context/AuthContext";

// Shown in place of the Console button while someone is signed in. Sign out
// brings the Console button back.
const UserMenu = ({ className = "" }) => {
    const { user, signOut } = useAuth();
    const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();

    return (
        <div className={`userMenu ${className}`}>
            <span className="userMenu__avatar" title={user?.email} aria-label={`Signed in as ${user?.email}`}>
                {initial}
            </span>
            <button type="button" className="userMenu__signout" onClick={signOut}>
                Sign out
            </button>
        </div>
    );
};

export default UserMenu;
