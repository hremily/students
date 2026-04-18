import { useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

export const UserUpdate = ({ userId }: { userId: string }) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");

    const handleUpdate = async () => {
        await UsersAPI.update(userId, { name, email, role });
        alert("User updated");
    };

    return (
        <div>
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} />
            <button onClick={handleUpdate}>Update User</button>
        </div>
    );
};