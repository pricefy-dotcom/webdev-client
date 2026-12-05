"use client";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/Table";
import * as client from "../client";

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  // 6.2.6.2
  const fetchUsers = async () => {
    const users = await client.findAllUsers();
    setUsers(users);
  };
  // 6.2.6.3: filter by role
  const filterUsersByRole = async (role: string) => {
    setRole(role);
    if (role) {
      const users = await client.findUsersByRole(role);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };
  // 6.2.6.3: filter by part of a first or last name
  const filterUsersByName = async (name: string) => {
    setName(name);
    if (name) {
      const users = await client.findUsersByPartialName(name);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };
  // 6.2.6.7: create a user with default values
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div id="wd-account-users">
      <button
        type="button"
        id="wd-add-people"
        onClick={createUser}
        className="float-end inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        <FaPlus /> Users
      </button>
      <h3 className="mb-3 text-2xl font-semibold">Users</h3>
      <div className="mb-3 flex gap-2">
        <input
          placeholder="Search people"
          value={name}
          onChange={(e) => filterUsersByName(e.target.value)}
          className="wd-filter-by-name w-1/4 rounded border border-neutral-300 px-3 py-1.5"
        />
        <select
          value={role}
          onChange={(e) => filterUsersByRole(e.target.value)}
          className="wd-select-role w-1/4 rounded border border-neutral-300 bg-white px-3 py-1.5"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
